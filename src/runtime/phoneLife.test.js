// The phone's apps: the calendar, sending money and gifts, places, business alerts and memories (the phone plan,
// HazePURPLEx, 2026-12-16).
import test from "node:test";
import assert from "node:assert/strict";
import { birthdaysAhead, businessesOf, calendarOf, companyAccounts, memoriesIn, memoriesOf, nextUp, placesOf, sendGift, sendMoney, storiesAboutHim } from "./phoneLife.js";
import { VENTURE_KINDS, hisOwnBusinesses, reachOf, settleVentures } from "./ventures.js";
import { fortuneOf } from "./character.js";
import { textThreadLines, textThreadWith } from "./phoneTexts.js";
import { withPlan, withScheduleEntry } from "./schedule.js";

const DAY = "2016-02-06";
const CLEM = { name: "Clemency Ashworth", group: "people", stage: "dating", met: "Fennick's", born: "1996-02-17", stages: [{ stage: "dating", date: "2016-02-01" }], deeds: [{ date: "2016-01-20", text: "published her profile of him" }] };
const world = (more = {}) => ({
  person: { home: "London", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune: 1000 } },
  character: { settings: { fortuneStat: "fortune" }, businesses: [{ name: "Z-Corpo", location: "City of London", account: true, bank: 3647, books: [{ date: DAY, text: "Tax", amount: -273 }] }], possessions: [{ name: "The flat", category: "Properties", location: "Soho, London" }] },
  household: { profiles: [{ name: CLEM.name, looks: "red hair" }] },
  circle: { people: [CLEM, { name: "Nicholas", group: "people", born: "1962" }, { name: "Dad", group: "circle", title: "His father", status: "dead", born: "1963-02-11" }] },
  schedule: {}, ...more,
});

test("birthdays: the living, with a day known, soonest first", () => {
  assert.deepEqual(birthdaysAhead(world().circle, DAY), [{ name: CLEM.name, date: "2016-02-17", turns: 20, days: 11 }]);
  assert.deepEqual(birthdaysAhead({ people: [{ name: "Leap", born: "1996-02-29" }] }, "2017-02-01").map((entry) => entry.date), ["2017-02-28"]);
  assert.deepEqual(birthdaysAhead({ people: [{ name: "Jan", born: "1990-01-03" }] }, "2016-12-20").map((entry) => [entry.date, entry.turns]), [["2017-01-03", 27]]);
});

test("the calendar says what comes round every day once, and shows only the days with something on", () => {
  let schedule = withScheduleEntry({ settings: { home: "London" } }, { kind: "routine", what: "Work on Z-Tally", every: "daily" });
  schedule = withPlan(schedule, { date: "2016-02-10", time: "20:00", what: "Dinner", with: CLEM.name, where: "Lokal" });
  const shown = calendarOf(world({ schedule }), DAY);
  assert.deepEqual(shown.every, ["Work on Z-Tally"]);
  assert.deepEqual(shown.days.map((day) => [day.date, day.plans.map((plan) => plan.what), day.items.length, day.birthdays.length]), [[DAY, [], 0, 0], ["2016-02-10", ["Dinner"], 0, 0], ["2016-02-17", [], 0, 1]]);
  assert.equal(nextUp(schedule, DAY).what, "Dinner");
  assert.deepEqual(placesOf(world({ schedule }), { home: "London", today: DAY }).map((place) => `${place.kind}: ${place.name}: ${place.what}`), ["plan: Lokal: Dinner · Wednesday, 8pm · Clemency Ashworth", "home: London: Home", "property: Soho, London: The flat", "business: City of London: Z-Corpo"]);
});

test("money sent leaves his bank, is in their chat for them to read, and is never more than he has", () => {
  const { world: after, paid } = sendMoney(world(), "Zandar", { to: CLEM.name, amount: 50, note: "for the cab", date: DAY, prefix: "£" });
  assert.equal(paid, 50);
  assert.equal(fortuneOf(after, "Zandar"), 950);
  assert.equal(textThreadWith(after.phone, CLEM.name).messages[0].sent, "£50");
  assert.match(textThreadLines(textThreadWith(after.phone, CLEM.name), { player: "Zandar" }), /Zandar \(2016-02-06\) \[sent them £50\]: for the cab/);
  const before = world();
  for (const wrong of [{ to: CLEM.name, amount: 5000 }, { to: "", amount: 5 }, { to: CLEM.name, amount: -5 }, { to: CLEM.name, amount: "x" }]) {
    const done = sendMoney(before, "Zandar", { date: DAY, ...wrong });
    assert.equal(done.world, before);
    assert.ok(done.problem);
  }
});

test("a gift is paid for, kept on her profile and card, and told once in their memories", () => {
  const { world: after, paid } = sendGift(world(), "Zandar", { to: CLEM.name, item: "Bunch of flowers", price: 45, note: "Well done on the piece", date: DAY });
  assert.equal(paid, 45);
  assert.equal(after.household.profiles[0].gifts[0].item, "Bunch of flowers");
  assert.equal(after.circle.people[0].deeds.at(-1).text, "was sent a gift: Bunch of flowers");
  const memories = memoriesOf(after, CLEM.name);
  assert.deepEqual(memories.map((row) => `${row.date} ${row.text}`), [" You met: Fennick's", "2016-01-20 Clemency published her profile of him", "2016-02-01 You started dating", "2016-02-06 You gave them Bunch of flowers", "2016-02-06 Your first texts"]);
  // Someone only on his cards gets one too.
  const nick = sendGift(world(), "Zandar", { to: "Nicholas", item: "Book", price: 15, date: DAY });
  assert.ok(memoriesOf(nick.world, "Nicholas").some((row) => row.text === "Nicholas was sent a gift: Book"));
  // Everyone's at once is each one's own, with the world read only once.
  let read = 0;
  const watched = new Proxy(after, { get: (target, key) => { if (key === "circle") read += 1; return target[key]; } }), rowsOf = memoriesIn(watched);
  for (const { name } of after.circle.people) assert.deepEqual(rowsOf(name), memoriesOf(after, name));
  assert.equal(read, 1);
});

test("his businesses, with what wants his attention", () => {
  const ventures = { ventures: [{ id: "v", name: "Z-Tally", kind: "app", stage: "growing", audience: 5000, quality: 20, subscription: 5, paying: 100, owner: "Z-Corpo", costs: 40 }] };
  const [row] = businessesOf(world({ ventures }), "Zandar");
  assert.equal(row.account.bank, 3647);
  assert.ok(row.month > 0);
  assert.ok(row.alerts.includes(row.grows > 0 ? "Its quality is low, so fewer people stay." : "Its quality is low, so people are leaving."));
  assert.deepEqual(companyAccounts(world()).map((firm) => [firm.name, firm.bank, firm.books.length]), [["Z-Corpo", 3647, 1]]);
  assert.deepEqual(storiesAboutHim([{ title: "Z-Tally wins an award" }, { title: "Iowa votes" }, { title: "A speech", playerRelated: true }], world({ ventures }), "Zandar").map((event) => event.title), ["Z-Tally wins an award", "A speech"]);
});
test("cash out of the bank: his own, an identity's while he is that man, and never more than there is", async () => {
  const { takeOutCash } = await import("./phoneLife.js"), { purseOf } = await import("./character.js");
  const w = { countryStats: { Zandar: { customStats: { fortune: 500 } } }, character: { cash: 20, settings: { fortuneStat: "fortune" }, identities: [{ id: "i1", name: "The Emperor", status: "active", fortune: 900, cash: 5 }] } };
  const out = takeOutCash(w, "Zandar", { amount: 120.5, date: DAY }); assert.equal(out.problem, ""); assert.equal(out.taken, 120.5); assert.deepEqual(purseOf(out.world, "Zandar"), { name: "", bank: 379.5, cash: 140.5 });
  for (const amount of [501, 0, -5, NaN]) { const no = takeOutCash(w, "Zandar", { amount, date: DAY }); assert.ok(no.problem); assert.equal(no.world, w); }
  const as = { ...w, character: { ...w.character, wearing: "i1" } }, his = takeOutCash(as, "Zandar", { amount: 900, date: DAY }).world; assert.deepEqual(purseOf(his, "Zandar"), { name: "The Emperor", bank: 0, cash: 905 }); assert.equal(his.character.cash, 20);
});

test("where he is meeting people says the day as he reads it, never 2016-03-10", () => {
  const schedule = withPlan(undefined, { date: "2016-03-10", part: "evening", what: "Union debate", where: "Oxford Union" });
  const [place] = placesOf({ schedule }, { today: "2016-03-03" }).filter((row) => row.kind === "plan");
  assert.equal(place.what, "Union debate · 10 Mar, evening");
});

test("cash paid in at the bank: never more than he has on him, and nothing lost on the way", async () => {
  const { payInCash } = await import("./phoneLife.js"), { purseOf } = await import("./character.js");
  const w = { countryStats: { Zandar: { customStats: { fortune: 500 } } }, character: { cash: 120.5, settings: { fortuneStat: "fortune" } } };
  const done = payInCash(w, "Zandar", { amount: 100.25, date: DAY });
  assert.deepEqual([done.problem, done.paid, purseOf(done.world, "Zandar")], ["", 100.25, { name: "", bank: 600.25, cash: 20.25 }]);
  for (const amount of [121, 0, -5, NaN]) { const no = payInCash(w, "Zandar", { amount, date: DAY }); assert.ok(no.problem); assert.equal(no.world, w); }
});

test("research going on is in what a year costs him, and none of it once it is paused or paid from elsewhere", async () => {
  const { moneyAYear } = await import("./phoneLife.js");
  const w = (research, moneyStat = "fortune") => world({ character: { settings: { fortuneStat: "fortune" } }, science: { settings: { moneyStat, yearlyCost: [2500] }, tree: [{ name: "Notes", field: "Body", tier: 1 }], research } });
  const work = { id: "r", tech: "Notes", funding: "standard", progress: 10 }, out = (one) => moneyAYear(one, "Zandar", { date: DAY }).out;
  assert.equal(out(w([work])) - out(w([])), 2500);
  assert.equal(out(w([{ ...work, funding: "paused" }])), out(w([])));
  assert.equal(out(w([work], "strategicReserves")), out(w([])));
});

test("royalties, a lover's allowance and a trading AI are in the year's sum, but for what goes to an identity (report 249)", async () => {
  const { moneyAYear } = await import("./phoneLife.js"), { aiTakings, aisOf, withAi, withNewAi } = await import("./ais.js"), { normalizeCharacter } = await import("./character.js");
  const year = (character = {}, more = {}) => moneyAYear(world({ character: { settings: { taxPersonal: 30 }, identities: [{ name: "The Emperor", status: "active" }], ...character }, ...more }), "Zandar", { date: "2016-01-04" }), none = year();
  const gift = { name: "Night Light", kind: "invention", release: "licensed", royalty: 1800, per: "month", status: "released" }, gifts = (more) => year({ gifts: [{ ...gift, ...more }] });
  assert.equal(gifts({}).in - none.in, 21600);
  assert.equal(gifts({}).tax, none.tax, "it isn't taxed when it is paid");
  assert.deepEqual([gifts({ status: "made" }), gifts({ release: "free" }), gifts({ credit: "The Emperor" })], [none, none, none]);
  const loves = (more) => year({}, { household: { lovers: [{ id: "l", name: "Ivy", status: "ongoing", allowance: 100, allowanceEvery: "week", ...more }] } }).in - none.in;
  assert.deepEqual([loves({}), loves({ status: "ended" }), loves({ allowanceTo: "The Emperor" })], [5214.29, 0, 0]);
  const made = withNewAi(normalizeCharacter({ settings: { taxPersonal: 30 } }), { name: "Desk" }), desk = withAi(made, aisOf(made)[0].id, { tier: "advanced", count: 1, job: { kind: "trading" } }), earns = aiTakings(desk, 365)[0].amount, trades = year(desk);
  assert.ok(earns > 0);
  assert.deepEqual([trades.in - none.in, Math.round(trades.tax - none.tax)], [earns, Math.round(earns * 0.3)]);
});

test("a job not begun and regular money not begun or over are in no year's sum until their day (report 228)", async () => {
  const { moneyAYear } = await import("./phoneLife.js");
  const year = (character, date) => moneyAYear(world({ character: { settings: { taxPersonal: 30 }, ...character } }), "Zandar", { date });
  const none = year({}, "2016-01-10"), job = { jobs: [{ name: "Valley Tools", role: "Designer", pay: 36500, started: "2016-02-01", status: "working" }] };
  assert.deepEqual(year(job, "2016-01-10"), none, "no pay and no tax before the first day");
  assert.equal(year(job, "2016-02-01").in - none.in, 36500);
  assert.equal(year(job, "2016-02-01").tax - none.tax, 10950);
  assert.equal(year({ jobs: [{ ...job.jobs[0], started: "" }] }, "2016-01-10").in - none.in, 36500, "a job with no day given is under way");
  const rent = { regular: [{ name: "Rent", kind: "cost", amount: 100, every: "month", from: "2016-02-01", until: "2016-05-01" }] }, out = (date) => year(rent, date).out - none.out;
  assert.deepEqual(["2016-01-31", "2016-02-01", "2016-04-30", "2016-05-01"].map(out), [0, 1200, 1200, 0]);
});

test("a place full to its room isn't told as shrinking; one that is losing people with room to spare is (B-568)", () => {
  const cafe = (audience, more = {}) => businessesOf(world({ ventures: { ventures: [{ id: "v", name: "Corner Coffee", kind: "cafe", stage: "growing", audience, sites: 5, staff: 28, quality: 50, sale: 5, ...more }] } }), "Zandar")[0];
  const reach = reachOf(cafe(100).venture), full = cafe(Math.round(reach * 0.995));
  assert.ok(full.grows < 0, "it settles just under full");
  assert.ok(full.alerts.includes("It's full. A new location would let it grow."));
  assert.ok(!full.alerts.includes("It's shrinking."));
  assert.equal(full.stage, "growing");
  const dear = cafe(Math.round(reach * 0.8), { sale: 60, quality: 10, momentum: "falling" });
  assert.ok(dear.alerts.includes("It's shrinking."));
  assert.equal(dear.stage, "shrinking");
});

test("a business that isn't open yet but pays its staff shows what that takes, on the phone and in his year", () => {
  const cafe = { id: "v", name: "Corner Coffee", kind: "cafe", stage: "building", staff: 6, wage: 18250, sites: 1, siteRent: 3500, costs: 100 };
  const at = (more) => world({ ventures: { ventures: [{ ...cafe, ...more }] } });
  assert.equal(businessesOf(at({}), "Zandar")[0].month, -9100, "thirty days of six wages, and its running costs");
  assert.equal(hisOwnBusinesses(at({}), "Zandar", { date: DAY }).out, 109200);
  assert.equal(businessesOf(at({ staff: 0, costs: 0 }), "Zandar")[0].month, 0);
  // Its books take the same for thirty days.
  const books = settleVentures(at({}).ventures, "2016-02-06", "2016-03-07");
  assert.deepEqual(books.costs.map((entry) => entry.amount), [9100]);
});

test("one about to outgrow its people says so before it stops growing", () => {
  const of = (staff, audience) => businessesOf(world({ ventures: { ventures: [{ id: "p", name: "Talks", kind: "podcast", stage: "launched", audience, quality: 60, momentum: "rising", rate: 1, staff }] } }), "Zandar")[0].alerts.filter((one) => /outgrow/.test(one));
  const near = VENTURE_KINDS.podcast.perStaff - 10;
  assert.deepEqual(of(null, near), ["It's about to outgrow its people. With 1 on its staff it would keep growing."]);
  assert.deepEqual(of(1, near), []);
  assert.deepEqual(of(null, Math.round(near / 3)), []);
});
