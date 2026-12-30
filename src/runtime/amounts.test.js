/*! Open Historia — sums as they are written, tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { countSaid, parseAmount, sumEvery, sumPer, yearlySum } from "./amounts.js";
import { fileCharacterReply, normalizeCharacter } from "./character.js";
import { applyDealOps, readDealLines } from "./deals.js";
import { applyVentureOps, readVentureLines } from "./ventures.js";
import { normalizeHousehold } from "./household.js";

const PLAYER = "Rowan Marsh", DATE = "2016-01-01";
const world = (character = {}) => ({ countryStats: { [PLAYER]: { customStats: { fortune: 1000 } } }, character: normalizeCharacter(character) });
const filed = (lines, from = world()) => fileCharacterReply(from, lines, { player: PLAYER, date: DATE });
const fortune = (next) => next.countryStats[PLAYER].customStats.fortune;

test("a sum with its time in it is that sum, each time", () => {
  for (const [said, sum, every, count] of [["£1,500 a month", "£1,500", "month", 1], ["1500/month", "1500", "month", 1], ["£300 per week", "£300", "week", 1], ["1500 pcm", "1500", "month", 1], ["£1,500 p.c.m.", "£1,500", "month", 1], ["£18k p.a.", "£18k", "year", 1], ["about £2.5k a month", "about £2.5k", "month", 1], ["500 every 3 months", "500", "month", 3], ["500 fortnightly", "500", "week", 2], ["£2,000 a month for 2 years", "£2,000", "month", 1]]) {
    assert.deepEqual(sumEvery(said), { sum, every, count }, said);
  }
  for (const said of ["1500", "£500 for 3 months", "3 months", "£12 an hour", "£50 a day", "25% of sales", "£2 per unit", "", null, 1500]) assert.equal(sumEvery(said), null, String(said));
  assert.equal(yearlySum("£2,000 a month"), 24000);
  assert.equal(yearlySum("30000"), 30000);
  assert.equal(sumPer("£24,000 a year", { every: "month" }), 2000);
  assert.ok(Number.isNaN(yearlySum("£12 an hour")));
  assert.equal(parseAmount("2 grand"), 2000);
});

test("regular money is paid what the line says, however it says it", () => {
  const next = filed(["[CHARACTER] regular add | name: Rent | kind: cost | amount: £1,500 a month", "[CHARACTER] regular add | name: Allowance | income: £18,000 a year", "[CHARACTER] regular add | name: Trust | kind: income | amount: £18,000 a year | every: month", "[CHARACTER] regular add | name: Gym | cost: £40 | per: week", "[CHARACTER] regular add | name: Odd | amount: a fair bit"].join("\n"));
  assert.deepEqual(next.world.character.regular.map(({ name, kind, amount, every }) => [name, kind, amount, every]), [["Rent", "cost", 1500, "month"], ["Allowance", "income", 18000, "year"], ["Trust", "income", 1500, "month"], ["Gym", "cost", 40, "week"], ["Odd", "cost", 0, "month"]]);
  assert.equal(fortune(next.world), 1000, "a regular cost is no purchase");
  assert.ok(next.notes.some((note) => note.startsWith("Odd: amount")), "one that can't be read is said");
});

test("wages, income, rent and upkeep by the month or the week come to a year's", () => {
  const { character } = filed(["[CHARACTER] job add | employer: Tesco | salary: £2,000 a month", "[CHARACTER] job add | employer: The Crown | salary: 500 | per: week", "[CHARACTER] item add | name: Loft | category: Properties | value: 200000 | let: £1,000 pcm | upkeep: £100 a month", "[CHARACTER] business add | name: Biz | income: £4,000 a month", "[CHARACTER] business add | name: Nova Ltd | director: Ann Lee | role: CEO | salary: £5,000 a month"].join("\n")).world;
  assert.deepEqual(character.jobs.map((job) => job.pay), [24000, 26000]);
  const loft = character.possessions.find((item) => item.name === "Loft");
  assert.deepEqual([loft.let, loft.upkeep], [12000, 1200]);
  assert.equal(character.businesses[0].income, 48000);
  assert.equal(character.businesses[1].directors[0].salary, 60000);
});

test("part of a company sold leaves him the rest of it, and its bank", () => {
  const from = world({ businesses: [{ id: "co", name: "Orion Ltd", stake: 60, account: true, bank: 5000 }] });
  const part = filed("[CHARACTER] business sell | name: Orion Ltd | stake: 10 | price: 20000", from).world;
  assert.deepEqual([part.character.businesses[0].stake, part.character.businesses[0].bank, fortune(part)], [50, 5000, 21000]);
  for (const all of ["", " | stake: 60", " | stake: 100"]) {
    const whole = filed(`[CHARACTER] business sell | name: Orion Ltd${all} | price: 20000`, from).world;
    assert.deepEqual([whole.character.businesses.length, fortune(whole)], [0, 21000], all);
  }
});

test("a share or a whole company sold or bought by an update is paid for", () => {
  const from = world({ businesses: [{ id: "co", name: "Orion Ltd", stake: 60, account: true, bank: 5000 }] });
  for (const [line, stake, status, sum] of [
    ["stake: 50 | price: 20000", 50, "running", 21000], ["stake: 80 | price: 400 | status: growing", 80, "growing", 600],
    ["status: sold | price: 20000", 60, "sold", 21000], ["stake: 0 | price: 20000", 0, "sold", 21000],
    ["stake: 60 | price: 20000", 60, "running", 1000], ["stake: 50", 50, "running", 1000],
  ]) {
    const next = filed(`[CHARACTER] business update | name: Orion Ltd | ${line}`, from).world, [firm] = next.character.businesses;
    assert.deepEqual([firm.stake, firm.status, firm.bank, fortune(next)], [stake, status, 5000, sum], line);
  }
  const sold = filed("[CHARACTER] business update | name: Orion Ltd | status: sold | price: 20000", from).world;
  assert.equal(fortune(filed("[CHARACTER] business update | name: Orion Ltd | status: sold | price: 20000", sold).world), 21000, "told again, it is paid once");
});

test("a thing sold, or none of it left, told by an update is gone", () => {
  const from = world({ possessions: [{ name: "Rolex", value: 5000 }, { name: "Cigar", quantity: 3 }] });
  const sold = filed("[CHARACTER] item update | name: Rolex | status: sold | price: 6500", from).world;
  assert.deepEqual([sold.character.possessions.map((item) => item.name), fortune(sold)], [["Cigar"], 7500]);
  assert.deepEqual(filed("[CHARACTER] item update | name: Cigar | quantity: 0", from).world.character.possessions.map((item) => item.name), ["Rolex"]);
  assert.equal(filed("[CHARACTER] item update | name: Cigar | quantity: 1", from).world.character.possessions[1].quantity, 1);
});

test("a company's, a job's or a study's state in other words is that state, and one nobody knows changes nothing", () => {
  const from = world({ businesses: [{ name: "Orion Ltd", status: "struggling" }], jobs: [{ name: "Tesco", status: "working" }], studies: [{ name: "Leeds", status: "attending" }] });
  const after = (kind, name, status) => filed(`[CHARACTER] ${kind} update | name: ${name} | status: ${status}`, from);
  for (const [kind, name, said, status] of [["business", "Orion Ltd", "bankrupt", "closed"], ["business", "Orion Ltd", "growing fast", "growing"], ["job", "Tesco", "resigned", "left"], ["job", "Tesco", "made redundant", "fired"], ["study", "Leeds", "graduated", "finished"]])
    assert.equal(after(kind, name, said).world.character[{ business: "businesses", job: "jobs", study: "studies" }[kind]][0].status, status, said);
  const odd = after("business", "Orion Ltd", "in talks");
  assert.equal(odd.world.character.businesses[0].status, "struggling");
  assert.ok(odd.notes.some((note) => note.includes("in talks")), "and it is said");
});

test("a deal's millions and billions are millions and billions, and its month is a month", () => {
  const offered = (said) => applyDealOps({}, readDealLines(["[DEAL] add | with: Beta Ltd | about: a licence", `[DEAL] offer | with: Beta Ltd | from: them | ${said}`].join("\n")), { date: DATE }).deals.deals[0].offers.theirs;
  assert.equal(offered("once: £1.2 million").once, 1200000);
  assert.equal(offered("once: 3bn").once, 3e9);
  assert.equal(offered("once: £10k up front").once, 10000);
  assert.equal(offered("once: 25% of the first year, about £40,000").once, 40000);
  const month = offered("amount: £3,000 a month"), year = offered("amount: £120,000 a year | every: month");
  assert.deepEqual([month.amount, month.every, year.amount, year.every], [3000, "month", 10000, "month"]);
  assert.equal(offered("amount: 3000").every, "unclear", "one with no time said is still asked about");
});

test("a business that reaches a million people has a million, from the Advisor or a skip", () => {
  const from = { ventures: [{ id: "wave", name: "Wave", kind: "app", stage: "growing", audience: 200000, quality: 60 }] };
  const after = (said, options = {}) => applyVentureOps(from, readVentureLines(`venture update | name: Wave | ${said}`, { tagged: false }), { date: DATE, ...options }).ventures.ventures[0];
  for (const [said, audience] of [["1.2 million", 1200000], ["1.3 million users", 1300000], ["250 thousand", 250000], ["+0.5 million", 700000], ["2bn", 2e9], ["1.4m users", 1400000], ["12,400 active users", 12400], ["+10%", 220000]]) {
    assert.equal(after(`audience: ${said}`).audience, audience, said);
    assert.equal(after(`audience: ${said}`, { skip: true }).audience, audience, `${said}, in a skip`);
  }
  const told = after("staff: 30 people | wage: £2,500 a month | quality: 80/100 | costs: £12,000 a year");
  assert.deepEqual([told.staff, told.wage, told.quality, told.costs], [30, 30000, 80, 1000]);
});

test("what she gives him by the year is not given every month", () => {
  const given = (allowance, allowanceEvery) => { const [her] = normalizeHousehold({ lovers: [{ name: "Eva Moss", allowance, allowanceEvery }] }).lovers; return [her.allowance, her.allowanceEvery]; };
  assert.deepEqual(given("£24,000 a year"), [24000, "year"]);
  assert.deepEqual(given("£2k a month"), [2000, "month"]);
  assert.deepEqual(given("£24,000 a year", "month"), [2000, "month"]);
  assert.deepEqual(given(3000, "month"), [3000, "month"]);
});

test("a word after a sum is no million or billion", async () => {
  const { firstSum } = await import("./amounts.js");
  const { sumIn } = await import("./hisActionLines.js");
  for (const [said, sign, amount] of [["10% back", "", 10], ["£3,000 more", "", 3000], ["-£50,000 moved", "-", 50000], ["+£1.2 million", "+", 1.2e6], ["£40k", "", 40000]]) assert.deepEqual(firstSum(said), { sign, amount }, said);
  assert.equal(firstSum("none"), null);
  for (const [said, sum] of [["£500 more", 500], ["500 back", 500], ["£1.2 million", 1.2e6], ["-900", -900], ["1 500", 1500], ["£5k a month", 5000]]) assert.equal(sumIn(said), sum, said);
});

test("how many of a thing is read as a figure, however it is written", () => {
  for (const [said, count] of [["3", 3], ["1,200", 1200], ["1,200 bricks", 1200], ["2 bottles", 2], ["3 cases of 12", 3], ["x3", 3], ["two", 2], ["a dozen", 12], ["half a dozen", 6], ["2 dozen", 24], ["a pair", 2], ["about 40", 40], ["0", 0], [4, 4]]) assert.equal(countSaid(said), count, String(said));
  for (const said of ["several", "all", "half", "", undefined]) assert.ok(Number.isNaN(countSaid(said)), String(said));
  const from = world({ possessions: [{ name: "Cigar", quantity: 500 }] });
  const cigars = (line) => filed(`[CHARACTER] item ${line}`, from).world.character.possessions[0]?.quantity;
  assert.deepEqual([cigars("update | name: Cigar | quantity: 1,200"), cigars("give | name: Cigar | to: Mia Stone | quantity: two"), cigars("update | name: Cigar | quantity: several"), cigars("add | name: Cigar | quantity: a dozen | price: 60")], [1200, 498, 500, 512]);
});

test("a director's rating and an identity's fame are read as they are shown", () => {
  const from = world({ businesses: [{ name: "Orion Ltd", account: true }], identities: [{ name: "Marcus Vane", fame: 10 }] });
  for (const [said, rating] of [["5/5", 5], ["5", 5], ["2 out of 5", 2], ["", 3], ["good", 3]]) assert.equal(filed(`[CHARACTER] business update | name: Orion Ltd | director: Ann Lee | role: CEO | rating: ${said}`, from).world.character.businesses[0].directors[0].rating ?? 3, rating, said);
  for (const [said, fame] of [["40/100", 40], ["40", 40], ["40%", 40]]) assert.equal(filed(`[CHARACTER] identity update | name: Marcus Vane | fame: ${said}`, from).world.character.identities[0].fame, fame, said);
});
