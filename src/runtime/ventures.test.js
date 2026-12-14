import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advisorVenturesBlock, applyVentureOps, fileVentureReply, kindOf, monthlyIncome, normalizeVentures, plansOfPeriod, readVentureLines, settleVentures, skipVenturesBlock, ventureSuggestions, withRelease, withVenture,
} from "./ventures.js";
import { planSuggestions } from "./weekPlanner.js";
import { describeRecordChanges, RECORD_SECTIONS } from "./recordChanges.js";
import { withMoneyIn, withMoneyOut } from "./character.js";

const channel = (extra = {}) => withVenture({}, { name: "Zandar Plays", kind: "youtube", stage: "launched", audience: 10000, quality: 60, ...extra });

test("kinds are read only by their key or label, never guessed from words", () => {
  assert.equal(kindOf("YouTube"), "youtube");
  assert.equal(kindOf("Mobile or video game"), "game");
  assert.equal(kindOf("podcast"), "podcast");
  assert.equal(kindOf("Spotify"), "");
  assert.equal(kindOf("a mobile game"), "");
  assert.equal(normalizeVentures({ ventures: [{ name: "X", kind: "pottery" }] }).ventures[0].kind, "other");
  assert.equal(normalizeVentures({ ventures: [{ name: "X", momentum: "viral" }] }).ventures[0].momentum, "steady");
});

test("the Advisor starts, plans a release for and closes a venture, and its lines leave the reply", () => {
  const reply = "Good idea.\n[VENTURE] add | name: Zandar Plays | kind: YouTube | platform: YouTube | stage: building | costs: 20\n[VENTURE] release | name: Zandar Plays | what: Oxford in 60 seconds | date: 2016-01-20";
  const filed = fileVentureReply({}, reply, { date: "2016-01-10" });
  assert.equal(filed.reply, "Good idea.");
  const [venture] = filed.world.ventures.ventures;
  assert.equal(venture.kind, "youtube");
  assert.equal(venture.stage, "building");
  assert.equal(venture.costs, 20);
  assert.equal(venture.audience, 0);
  assert.equal(venture.started, "2016-01-10");
  assert.deepEqual(venture.releases.map((rel) => [rel.what, rel.status, rel.date]), [["Oxford in 60 seconds", "planned", "2016-01-20"]]);
  const gone = fileVentureReply(filed.world, "[VENTURE] remove | name: zandar plays");
  assert.equal(gone.world.ventures.ventures.length, 0);
});

test("an update of a venture he has not started is not filed", () => {
  const filed = fileVentureReply({}, "[VENTURE] update | name: Ghost | audience: 5000");
  assert.equal(filed.changed, false);
});

test("a time skip moves the audience, files a release with how it did, and may not start ventures", () => {
  const ops = readVentureLines("venture update | name: Zandar Plays | audience: +2,500 | quality: 65 | momentum: rising | release: Oxford in 60 seconds | result: 40k views\nventure update | name: New Thing | audience: 900", { tagged: false });
  const done = applyVentureOps(channel(), ops, { date: "2016-02-01", skip: true });
  const [venture] = done.ventures.ventures;
  assert.equal(done.ventures.ventures.length, 1);
  assert.equal(venture.audience, 12500);
  assert.equal(venture.quality, 65);
  assert.equal(venture.momentum, "rising");
  assert.deepEqual(venture.releases.map((rel) => [rel.what, rel.status, rel.result]), [["Oxford in 60 seconds", "out", "40k views"]]);
  assert.equal(applyVentureOps(channel(), readVentureLines("venture update | name: Zandar Plays | audience: -10%", { tagged: false }), { skip: true }).ventures.ventures[0].audience, 9000);
  assert.equal(applyVentureOps(channel(), readVentureLines("venture update | name: Zandar Plays | audience: 12.4k", { tagged: false }), { skip: true }).ventures.ventures[0].audience, 12400);
});

test("its money comes from the audience at the kind's rate, less its costs; nothing before it is out", () => {
  assert.equal(monthlyIncome(channel().ventures[0]), 200);
  assert.equal(monthlyIncome(channel({ stage: "building" }).ventures[0]), 0);
  assert.equal(monthlyIncome(channel({ rate: 0.1 }).ventures[0]), 1000);
  const plans = [{ date: "2016-01-05", what: "Work on Zandar Plays", status: "done" }];
  const settled = settleVentures(channel({ costs: 30 }), "2016-01-01", "2016-01-31", { lines: ["venture update | name: Zandar Plays | audience: 12000"], plans });
  // The average of 10,000 and 12,000 for 30 days at 0.02 a month.
  assert.deepEqual(settled.payments.map((entry) => [entry.name, entry.amount]), [["Zandar Plays", 220]]);
  assert.deepEqual(settled.costs.map((entry) => entry.amount), [30]);
  assert.equal(settled.ventures.ventures[0].earned, 190);
  assert.equal(settled.ventures.ventures[0].history.at(-1).audience, 12000);
});

test("one nobody worked on fades, and after three skips is fading; a missed plan is not work", () => {
  let record = channel();
  for (let round = 0; round < 3; round++) record = settleVentures(record, "2016-01-01", "2016-01-31", { plans: [{ date: "2016-01-05", what: "Work on Zandar Plays", status: "missed" }] }).ventures;
  const [venture] = record.ventures;
  assert.equal(venture.stage, "fading");
  assert.equal(venture.momentum, "falling");
  assert.equal(venture.idle, 3);
  assert.ok(venture.audience < 10000 * 0.92);
  const worked = settleVentures(record, "2016-01-01", "2016-01-31", { plans: [{ date: "2016-01-05", what: "Work on Zandar Plays", status: "done" }] }).ventures.ventures[0];
  assert.equal(worked.idle, 0);
  assert.equal(worked.audience, venture.audience);
});

test("the plans of a period are its days' own", () => {
  // After the first day, to the last, as the schedule counts: the day between two skips counts in one.
  const world = { schedule: { plans: [{ date: "2016-01-01", what: "a" }, { date: "2016-01-15", what: "b" }, { date: "2016-01-31", what: "c" }, { date: "2016-02-02", what: "d" }] } };
  assert.deepEqual(plansOfPeriod(world, "2016-01-01", "2016-01-31").map((plan) => plan.what), ["b", "c"]);
});

test("the Week Planner offers work on each venture still going", () => {
  const ventures = withVenture(channel(), { name: "Old Blog", kind: "blog", stage: "closed" });
  assert.deepEqual(ventureSuggestions(ventures), ["Work on Zandar Plays"]);
  const group = planSuggestions({ ventures }).find((entry) => entry.group === "Ventures");
  assert.deepEqual(group.plans.map((plan) => [plan.what, plan.kind]), [["Work on Zandar Plays", "project"]]);
});

test("the blocks tell the AI the sizes and the planned work, and the skip's line format", () => {
  const start = channel();
  const record = withRelease(start, start.ventures[0].id, { what: "Q&A", date: "2016-01-20" });
  const skip = skipVenturesBlock(record, { player: "Zandar", plans: [{ what: "Work on Zandar Plays", date: "2016-01-05" }] });
  assert.match(skip, /10,000 subscribers/);
  assert.match(skip, /RELEASES DUE: "Q&A" on 2016-01-20/);
  assert.match(skip, /planned 1 session of work/);
  assert.match(skip, /venture update \| name:/);
  assert.equal(skipVenturesBlock({}), "");
  assert.match(advisorVenturesBlock({}), /\[VENTURE\] add/);
  assert.match(advisorVenturesBlock(record), /\[VENTURE\] release/);
});

test("changes to ventures are in the history of changes", () => {
  assert.ok(RECORD_SECTIONS.includes("ventures"));
  const before = { ventures: channel() };
  const after = { ventures: applyVentureOps(before.ventures, readVentureLines("venture update | name: Zandar Plays | audience: 11000 | stage: growing", { tagged: false }), { skip: true }).ventures };
  const notes = describeRecordChanges(before, after).notes.join("\n");
  assert.match(notes, /Zandar Plays: 10,000 → 11,000/);
  assert.match(notes, /Zandar Plays now growing/);
});

test("money in and out of his Fortune", () => {
  const world = { countryStats: { Zandar: { customStats: { fortune: 100 } } } };
  const paid = withMoneyIn(world, "Zandar", { amount: 50, text: "Zandar Plays, 30 days", date: "2016-01-31" });
  const charged = withMoneyOut(paid.world, "Zandar", { amount: 500, text: "costs", date: "2016-01-31" });
  assert.equal(charged.paid, 150);
  assert.equal(charged.world.countryStats.Zandar.customStats.fortune, 0);
});

test("a short name is work only where the plan names it whole", () => {
  const x = withVenture({}, { name: "X", kind: "app", stage: "launched", audience: 1000 });
  const idle = settleVentures(x, "2016-01-01", "2016-01-31", { plans: [{ date: "2016-01-05", what: "Explore the city", status: "done" }] }).ventures.ventures[0];
  assert.equal(idle.idle, 1);
  const worked = settleVentures(x, "2016-01-01", "2016-01-31", { plans: [{ date: "2016-01-05", what: "Work on X", status: "done" }] }).ventures.ventures[0];
  assert.equal(worked.idle, 0);
});

test("a venture is never renamed onto another's name, which would lose one", () => {
  let v = withVenture({}, { name: "Alpha", kind: "app" });
  v = withVenture(v, { name: "Beta", kind: "app" });
  const beta = v.ventures.find((venture) => venture.name === "Beta");
  const after = withVenture(v, { ...beta, name: "alpha" });
  assert.deepEqual(after.ventures.map((venture) => venture.name), ["Alpha", "Beta"]);
  const renamed = applyVentureOps(v, readVentureLines("[VENTURE] update | name: Beta | new name: Gamma"));
  assert.deepEqual(renamed.ventures.ventures.map((venture) => venture.name), ["Alpha", "Gamma"]);
  const refused = applyVentureOps(v, readVentureLines("[VENTURE] update | name: Beta | new name: Alpha"));
  assert.deepEqual(refused.ventures.ventures.map((venture) => venture.name), ["Alpha", "Beta"]);
});

test("a planned release whose day passed comes out though the skip said nothing of it", () => {
  const start = channel();
  const record = withRelease(start, start.ventures[0].id, { what: "Q&A", date: "2016-01-20" });
  const later = withRelease(record, start.ventures[0].id, { what: "Finale", date: "2016-03-01" });
  const settled = settleVentures(later, "2016-01-01", "2016-01-31").ventures.ventures[0];
  assert.deepEqual(settled.releases.map((rel) => [rel.what, rel.status]), [["Q&A", "out"], ["Finale", "planned"]]);
  assert.equal(settled.idle, 0);
});

test("no running costs are taken, or written as paid, where he keeps no Fortune the game can move", () => {
  const charged = withMoneyOut({ character: {} }, "Zandar", { amount: 50, text: "costs", date: "2016-01-31" });
  assert.equal(charged.paid, 0);
  assert.equal((charged.world.character?.ledger ?? []).length, 0);
});

test("with no ventures, the Advisor is told only how to start one", () => {
  assert.ok(advisorVenturesBlock({}).length < 500);
  assert.doesNotMatch(advisorVenturesBlock({}), /RELEASE >/);
});

test("a business earns from its orders: customers, how often they order, the order, his cut, what it can serve, its promo and costs", async () => {
  const { businessTrade } = await import("./ventures.js");
  const record = { ventures: [{ name: "Z Food", kind: "business", stage: "launched", audience: 380, orders: 0.4, price: 28, cut: 25, capacity: 100, market: 40000, promo: "free first order", promoSpend: 70, costs: 300, owner: "Zandar Zandarian Ltd" }] };
  const z = normalizeVentures(record).ventures[0];
  assert.equal(kindOf("Business"), "business");
  // A week: 152 orders wanted, 100 served (its capacity), 52 lost; 100 × 28 × 25% in; 70 on the promo.
  assert.deepEqual(businessTrade(z, 7), { orders: 100, sales: 0, lost: 52, revenue: 700, promo: 70, making: 0 });
  // Its audience is held to the customers it can reach.
  assert.equal(normalizeVentures({ ventures: [{ ...record.ventures[0], audience: 90000 }] }).ventures[0].audience, 40000);
  // A skip that grows it 600 and says two riders joined: served from the average customers, paid and charged.
  const settled = settleVentures(record, "2016-01-08", "2016-01-15", { lines: ["venture update | name: Z Food | customers: +600 | capacity: 400"] });
  const after = settled.ventures.ventures[0];
  assert.equal(after.audience, 980);
  assert.equal(after.capacity, 400);
  assert.deepEqual(after.last, { orders: 272, sales: 0, lost: 0, revenue: 1904, spent: 140, short: 0, days: 7, share: 100 });
  assert.deepEqual(settled.payments, [{ name: "Z Food", amount: 1904, days: 7 }]);
  assert.deepEqual(settled.costs, [{ name: "Z Food", amount: 140, days: 7 }]);
  // The skip moves what it can serve and how often people order, never his price, cut or promo.
  const skipped = applyVentureOps(record, readVentureLines("venture update | name: Z Food | price: 1 | cut: 90 | promo: none | capacity: 50", { tagged: false }), { skip: true }).ventures.ventures[0];
  assert.deepEqual([skipped.price, skipped.cut, skipped.promo, skipped.capacity], [28, 25, "free first order", 50]);
  // The Advisor sets his choices, and ends a promo.
  const told = applyVentureOps(record, readVentureLines("[VENTURE] update | name: Z Food | promo: none | cut: 30% | average order: £26 | promo spend: 200 | owned by: Z Holdings")).ventures.ventures[0];
  assert.deepEqual([told.promo, told.promoSpend, told.cut, told.price, told.owner], ["", 200, 30, 26, "Z Holdings"]);
  // Both read its numbers; the skip is told an edge beyond his time counts in full.
  assert.match(advisorVenturesBlock(record, { player: "Zandar" }), /Z Food \(Business; owned by Zandar Zandarian Ltd\): launched; 380 customers of about 40,000 it can reach where it is; each orders 0\.4 times a week, about 28 an order; he keeps 25% of what customers pay; it can serve 100 orders a week/);
  const skip = skipVenturesBlock(record, { player: "Zandar" });
  assert.match(skip, /knowledge or powers beyond his time/);
  assert.match(skip, /capacity: <orders a week it can now serve>/);
  // A budget a week with no promo named still counts; "promo: none" ends both.
  const budget = applyVentureOps(record, readVentureLines("[VENTURE] update | name: Z Food | promo: none | marketing: 150")).ventures.ventures[0];
  assert.deepEqual([budget.promo, budget.promoSpend], ["", 150]);
  assert.match(advisorVenturesBlock({ ventures: [budget] }), /running: marketing \(150 a week\)/);
  const ended = applyVentureOps(record, readVentureLines("[VENTURE] update | name: Z Food | promo: off")).ventures.ventures[0];
  assert.deepEqual([ended.promo, ended.promoSpend], ["", 0]);
  // Running at a loss shows: a promo costing more than it brings.
  assert.ok(monthlyIncome({ ...z, promoSpend: 1000 }) < 0);
});

test("a business's owner decides whose money it is: his, one of his identities', his with someone, or someone else's", async () => {
  const { ownerOf, shareOf, venturesOwners } = await import("./ventures.js");
  const world = { character: { businesses: [{ name: "Zandar Zandarian Ltd" }, { name: "Vane Trading", heldBy: "Max Vane" }], identities: [{ name: "Max Vane", fortune: 0 }] } };
  const owners = venturesOwners(world, "Zandar Zandarian");
  assert.deepEqual(owners, { him: ["Zandar Zandarian", "Zandar Zandarian Ltd"], identities: ["Max Vane"] });
  const of = (owner, stake = null) => [ownerOf({ owner }, owners), shareOf({ owner, stake }, owners)];
  assert.deepEqual(of(""), ["him", 1]);
  assert.deepEqual(of("Zandar"), ["him", 1]);
  assert.deepEqual(of("Zandar Zandarian Limited"), ["him", 1]);
  assert.deepEqual(of("Max Vane"), ["identity", 1]);
  assert.deepEqual(of("Zandar and Clem"), ["joint", 0.5]);
  assert.deepEqual(of("Clemency Ashworth"), ["other", 0]);
  assert.deepEqual(of("Clemency Ashworth", 30), ["other", 0.3]);
  const cafe = { name: "Clem's Café", kind: "business", stage: "launched", audience: 200, orders: 1, price: 10, cut: 100, costs: 300, owner: "Clemency Ashworth", stake: 25 };
  const vane = { name: "Night Market", kind: "business", stage: "launched", audience: 100, orders: 1, price: 20, cut: 50, owner: "Max Vane" };
  // Thirty days: his quarter of the café's takings and costs; all of the market's, into Max Vane's account. The café
  // is hers to run: it does not fade for want of his work.
  const settled = settleVentures({ ventures: [cafe, vane] }, "2016-01-01", "2016-01-31", { owners });
  assert.deepEqual(settled.payments.map((entry) => [entry.name, Math.round(entry.amount), entry.identity || ""]), [["Clem's Café", Math.round(200 * 30 / 7 * 10 * 0.25), ""], ["Night Market", Math.round(100 * 30 / 7 * 20 * 0.5), "Max Vane"]]);
  assert.deepEqual(settled.costs.map((entry) => [entry.name, entry.amount]), [["Clem's Café", 75]]);
  const after = settled.ventures.ventures;
  assert.equal(after[0].audience, 200, "hers: no fade");
  assert.equal(after[0].last.share, 25);
  assert.equal(after[1].audience, 100, "a business runs without him: no fade");
  assert.equal(after[1].idle, 0);
  const told = advisorVenturesBlock({ ventures: [cafe, vane] }, { owners });
  assert.match(told, /Clem's Café \(Business; Clemency Ashworth's, run by them; his share 25%\)/);
  assert.match(told, /Night Market \(Business; held under his identity Max Vane: its money goes to that identity's account, and in public it is Max Vane's, never his\)/);
  // The Advisor sets who owns it and his share.
  const moved = applyVentureOps({ ventures: [vane] }, readVentureLines("[VENTURE] update | name: Night Market | owner: Clemency Ashworth | his share: 40%")).ventures.ventures[0];
  assert.deepEqual([moved.owner, moved.stake], ["Clemency Ashworth", 40]);
});

test("an identity's own account pays its business's costs, never below nothing", async () => {
  const { withMoneyOut } = await import("./character.js");
  const done = withMoneyOut({ character: { identities: [{ name: "Max Vane", fortune: 100 }] } }, "Zandar", { amount: 150, text: "Night Market: running costs", date: "2016-01-31", from: "Max Vane" });
  assert.deepEqual([done.paid, done.from, done.world.character.identities[0].fortune], [100, "Max Vane", 0]);
});

test("a product is sold once to each new customer at its price to buy, less the store's cut and what each costs to make; its launch is its first release", async () => {
  const { businessTrade } = await import("./ventures.js");
  // Fate: a paid game at £2.99, the stores keeping 30%; 1,800 players to 18,700 in a skip is 16,900 sales.
  const fate = { name: "Fate", kind: "business", stage: "growing", audience: 1800, orders: 0, sale: 2.99, cut: 70 };
  const settled = settleVentures({ ventures: [fate] }, "2016-01-08", "2016-01-11", { lines: ["venture update | name: Fate | players: 18700"] });
  assert.deepEqual(settled.payments, [{ name: "Fate", amount: Math.round(16900 * 2.99 * 0.7 * 100) / 100, days: 3 }]);
  assert.equal(settled.ventures.ventures[0].last.sales, 16900);
  // Players lost buy nothing back: no sales, no refunds.
  assert.deepEqual(settleVentures({ ventures: [fate] }, "2016-01-08", "2016-01-11", { lines: ["venture update | name: Fate | players: -300"] }).payments, []);
  // A gadget: £20 each, £8 to make, 50 a week it can make; 80 new buyers in a week sell 50, 30 lost.
  const gadget = { kind: "business", stage: "launched", audience: 100, orders: 0, sale: 20, unitCost: 8, capacity: 50 };
  assert.deepEqual(businessTrade(normalizeVentures({ ventures: [{ name: "Gadget", ...gadget }] }).ventures[0], 7, 140, { gained: 80 }), { orders: 0, sales: 50, lost: 30, revenue: 1000, promo: 0, making: 400 });
  // Still being built, nothing is sold; its launch on its day makes it launched, and its sales count from then.
  const building = { name: "Gate", kind: "business", stage: "building", audience: 0, orders: 0, sale: 3, cut: 70, releases: [{ what: "Launch", date: "2016-02-01", status: "planned" }] };
  const before = settleVentures({ ventures: [{ ...building, releases: [{ what: "Launch", date: "2016-03-01", status: "planned" }] }] }, "2016-01-25", "2016-02-05", { lines: ["venture update | name: Gate | players: 500"] });
  assert.deepEqual([before.ventures.ventures[0].stage, before.payments.length], ["building", 0]);
  const launched = settleVentures({ ventures: [building] }, "2016-01-25", "2016-02-05", { lines: ["venture update | name: Gate | players: 500"] });
  assert.equal(launched.ventures.ventures[0].stage, "launched");
  assert.ok(launched.notes.includes("Gate: launched"));
  assert.equal(launched.payments[0].amount, 1050);
  // The Advisor sets the price to buy and the cost to make.
  const priced = applyVentureOps({ ventures: [building] }, readVentureLines("[VENTURE] update | name: Gate | price to buy: £3.99 | cost to make: 0.5")).ventures.ventures[0];
  assert.deepEqual([priced.sale, priced.unitCost], [3.99, 0.5]);
});

test("LAUNCH > files a product on sale at once, and the skip's results are marked new for the story the day they come", () => {
  const filed = fileVentureReply({}, [
    "The Gate is live.",
    "[VENTURE] add | name: The Gate | kind: business | stage: launched | price to buy: £2.99 | cut: 70 | orders: 0 | owner: Zandar Zandarian Ltd",
    "[VENTURE] release | name: The Gate | what: Launch | date: 2016-01-11",
  ].join("\n"), { date: "2016-01-11" });
  const gate = filed.world.ventures.ventures[0];
  assert.deepEqual([gate.kind, gate.stage, gate.sale, gate.cut, gate.orders, gate.owner], ["business", "launched", 2.99, 70, 0, "Zandar Zandarian Ltd"]);
  assert.equal(filed.reply, "The Gate is live.");
  // Its first skip sells to its new players.
  const settled = settleVentures(filed.world.ventures, "2016-01-11", "2016-01-14", { lines: ["venture update | name: The Gate | players: +1000"] });
  assert.equal(settled.payments[0].amount, 2093);
  const told = advisorVenturesBlock(settled.ventures, { date: "2016-01-14" });
  assert.match(told, /NEW from the time skip just past: tell him once/);
  assert.doesNotMatch(advisorVenturesBlock(settled.ventures, { date: "2016-01-15" }), /NEW from the time skip/);
});

test("a business paid in cash pays its takings into the owner's pocket and its costs out of it, never through a bank", async () => {
  const { withMoneyIn, withMoneyOut } = await import("./character.js");
  const owners = { him: ["Zandar"], identities: ["Max Vane"] };
  const den = { name: "Card Den", kind: "business", stage: "launched", audience: 70, orders: 1, price: 30, cut: 100, costs: 600, owner: "Max Vane", cash: "yes" };
  const settled = settleVentures({ ventures: [den] }, "2016-01-01", "2016-01-31", { owners });
  assert.deepEqual(settled.payments.map((entry) => [entry.identity, entry.cash]), [["Max Vane", true]]);
  assert.deepEqual(settled.costs.map((entry) => [entry.identity, entry.cash, entry.amount]), [["Max Vane", true, 600]]);
  // As the time skip pays them (AI/gameplay.js): into Max Vane's cash, his bank untouched.
  let world = { character: { identities: [{ name: "Max Vane", fortune: 500 }] } };
  for (const entry of settled.payments) world = withMoneyIn(world, "Zandar", { amount: entry.amount, text: entry.name, date: "2016-01-31", to: entry.identity, cash: entry.cash }).world;
  for (const entry of settled.costs) world = withMoneyOut(world, "Zandar", { amount: entry.amount, text: entry.name, date: "2016-01-31", from: entry.identity, cash: entry.cash }).world;
  const vane = world.character.identities[0];
  assert.equal(vane.fortune, 500);
  assert.equal(Math.round(vane.cash), Math.round(70 * 30 / 7 * 30) - 600);
  // Never below nothing: an empty pocket pays what it has.
  const short = withMoneyOut({ character: { cash: 40 } }, "Zandar", { amount: 100, text: "riders", date: "2016-01-31", cash: true });
  assert.deepEqual([short.paid, short.world.character.cash], [40, 0]);
  // The Advisor is told, and sets it by a line.
  assert.match(advisorVenturesBlock({ ventures: [den] }, { owners }), /that identity's pocket, in cash/);
  const mine = applyVentureOps({ ventures: [{ ...den, owner: "" }] }, readVentureLines("[VENTURE] update | name: Card Den | cash: yes")).ventures.ventures[0];
  assert.equal(mine.cash, true);
  assert.match(advisorVenturesBlock({ ventures: [mine] }, { owners }), /paid in cash: its takings go into the owner's pocket/);
  assert.equal(applyVentureOps({ ventures: [mine] }, readVentureLines("[VENTURE] update | name: Card Den | cash: no")).ventures.ventures[0].cash, undefined);
});
