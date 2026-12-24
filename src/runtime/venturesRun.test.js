// Ventures that run themselves ("Why do we have to work on stuff to even to work", HazePURPLEx, 2026-12-14): how they
// make money, their staff, JAX running them, the companies that own them with their own accounts, and six months of
// it played out as the time skip pays it.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advisorVenturesBlock, applyVentureOps, businessTrade, capacityOf, churnOf, growthOf, normalizeVentures, payerOf, readVentureLines, settleVentures, shareOf, skipVenturesBlock, skipVenturesReminder, venturesOwners, withVenture,
} from "./ventures.js";
import { addGameDays } from "./gameDates.js";
import { applyCharacterOps, companyAccountOf, netWorthOf, normalizeCharacter, readCharacterLines, settleCharacterPeriod, withMoneyIn, withMoneyOut } from "./character.js";

const one = (venture) => normalizeVentures({ ventures: [{ name: "It", stage: "launched", ...venture }] }).ventures[0];

test("every venture makes money any way set: ads, a price to buy, a subscription some pay, orders; the store's cut never off the ads", () => {
  // Z Clerk: 1,000 users, 4p of ads each, 5% paying £15 a month, the stores keeping 30%.
  const clerk = one({ kind: "app", audience: 1000, rate: 0.04, subscription: 15, paying: 5, cut: 70 });
  const month = businessTrade(clerk, 30);
  assert.equal(month.ads, 40);
  assert.equal(month.subs, 1000 * 0.05 * 15 * 0.7);
  assert.equal(month.revenue, 40 + 525);
  // A book: each new reader buys it once.
  const book = one({ kind: "book", audience: 100, sale: 8, cut: 15 });
  assert.equal(businessTrade(book, 30, 100, { gained: 50 }).sold, 50 * 8 * 0.15);
  assert.equal(book.orders, 0, "only a business orders by default");
  assert.equal(one({ kind: "business" }).orders, 1);
  // The Advisor sets the lines on any kind; one product is one venture, its tier a line of it.
  const set = applyVentureOps({ ventures: [{ name: "Z Clerk", kind: "app", stage: "launched" }] }, readVentureLines("[VENTURE] update | name: Z Clerk | subscription: £15 | paying: 5% | cut: 70")).ventures.ventures[0];
  assert.deepEqual([set.subscription, set.paying, set.cut], [15, 5, 70]);
  assert.match(advisorVenturesBlock({ ventures: [set] }), /One product is ONE venture: a new tier, a price, a subscription, an edition or a business version of it is an update of its lines, never a second venture/);
  assert.match(advisorVenturesBlock({ ventures: [set] }), /tiers: Free: \d+; Premium, 15 a month: \d+/);
});

test("staff: paid every skip; a business that takes orders serves what they can (or what he can alone), anything else grows faster with them", () => {
  const cafe = one({ kind: "business", audience: 600, orders: 1, price: 5, staff: 1, wage: 16000 });
  assert.equal(capacityOf(cafe), 250);
  assert.equal(capacityOf({ ...cafe, staff: 0 }), 50);
  assert.equal(capacityOf({ ...cafe, staff: null }), Infinity, "staff never said: no limit, as before");
  assert.equal(capacityOf({ ...cafe, capacity: 900 }), 900, "a capacity set stands");
  const week = businessTrade(cafe, 7);
  assert.deepEqual([week.orders, week.lost, week.wages], [250, 350, Math.round((16000 * 7 / 365) * 100) / 100]);
  // Two developers on an app grow it as two sessions of work a week would.
  const app = { kind: "app", stage: "launched", audience: 2000, quality: 50, started: "2016-01-01" };
  const alone = settleVentures({ ventures: [{ name: "A", ...app }] }, "2016-01-01", "2016-01-31").ventures.ventures[0];
  const team = settleVentures({ ventures: [{ name: "A", ...app, staff: 2, wage: 35000 }] }, "2016-01-01", "2016-01-31");
  assert.ok(team.ventures.ventures[0].audience > alone.audience);
  assert.equal(team.costs[0].amount, Math.round((2 * 35000 * 30 / 365) * 100) / 100);
  // Hires and firings are lines; the skip may say staff quit.
  const hired = applyVentureOps({ ventures: [{ name: "Cafe", kind: "business", staff: 2 }] }, readVentureLines("[VENTURE] update | name: Cafe | staff: +2 | wage: 18000")).ventures.ventures[0];
  assert.deepEqual([hired.staff, hired.wage], [4, 18000]);
  assert.equal(applyVentureOps({ ventures: [hired] }, readVentureLines("venture update | name: Cafe | staff: -1", { tagged: false }), { skip: true }).ventures.ventures[0].staff, 3);
});

test("run by JAX: an update every two weeks across short skips, staff for its orders and a fifth more within what it can pay, a promo at a tenth of its take, its prices never touched", () => {
  const owners = { him: ["Zandar"], identities: [], held: {}, accounts: [] };
  let record = { settings: { manager: "JAX" }, ventures: [{ name: "Bean", kind: "business", stage: "launched", audience: 900, quality: 60, orders: 1, price: 6, staff: 0, wage: 16000, auto: true, started: "2016-01-01" }] };
  // One-day skips: the update comes on the fourteenth day, not never.
  let quality = 60;
  for (let day = 0; day < 14; day++) {
    const done = settleVentures(record, addGameDays("2016-01-01", day), addGameDays("2016-01-01", day + 1), { owners });
    record = done.ventures;
    if (day < 13) assert.equal(record.ventures[0].quality, quality);
  }
  assert.equal(record.ventures[0].quality, quality + 1);
  quality += 1;
  const bean = record.ventures[0];
  assert.equal(bean.price, 6, "its prices are his");
  // 900+ customers a week, a fifth more: 5 staff.
  assert.equal(bean.staff, Math.ceil((bean.audience * 1.2) / 250));
  // (Marketing levels, 2026-12-16: JAX picks the level a tenth of its take pays for; the weekly spend is the level's.)
  assert.ok(["light", "standard"].includes(bean.autoMarketing) && bean.promoSpend === 0 && bean.promo === "", JSON.stringify([bean.autoMarketing, bean.promoSpend, bean.promo]));
  assert.match(bean.last.auto, /^JAX: /);
  // Only what the money can pay: £1,000 and its takings pay so many months of wages.
  const poor = settleVentures({ settings: { manager: "JAX" }, ventures: [{ name: "Bean", kind: "business", stage: "launched", audience: 5000, quality: 60, orders: 1, price: 0.5, staff: 0, wage: 16000, auto: true, started: "2016-01-01" }] }, "2016-01-01", "2016-01-08", { owners, funds: () => 1000 });
  const month = 5000 * (30 / 7) * 0.5;
  assert.equal(poor.ventures.ventures[0].staff, Math.floor((1000 + month) / (16000 / 12)));
  // Demand gone: it lets them go.
  const quiet = settleVentures({ settings: { manager: "JAX" }, ventures: [{ ...bean, audience: 100 }] }, "2016-02-01", "2016-02-08", { owners });
  assert.equal(quiet.ventures.ventures[0].staff, 1);
  assert.match(quiet.ventures.ventures[0].last.auto, /let \d+ go/);
  // He hands it over or takes it back by a line; the skip is told the game runs it.
  const handed = applyVentureOps({ ventures: [{ name: "Z Clerk", kind: "app" }] }, readVentureLines("[VENTURE] update | name: Z Clerk | run by JAX: yes")).ventures.ventures[0];
  assert.equal(handed.auto, true);
  assert.equal(applyVentureOps({ ventures: [handed] }, readVentureLines("[VENTURE] update | name: Z Clerk | auto: no")).ventures.ventures[0].auto, undefined);
  assert.match(skipVenturesBlock({ settings: { manager: "JAX" }, ventures: [{ ...handed, stage: "launched" }] }, { days: 30 }), /run by JAX: the game ships its updates, staffs it and markets it every skip/);
});

test("the skip is told what the game grows each by itself this period, and to write only what happens beyond it", () => {
  const block = skipVenturesBlock({ ventures: [{ name: "Vlog", kind: "youtube", stage: "launched", audience: 0, quality: 50 }] }, { days: 30 });
  assert.match(block, /the game grows it by itself this period, to the figure under Ventures' Numbers/);
  assert.match(block, /Write an audience line only for an event that is itself about something else moving it/);
  assert.match(block, /Nothing fades for want of/);
  // A full cafe stands still, whatever one of its regulars does.
  const cafe = skipVenturesBlock({ ventures: [{ name: "Bean", kind: "cafe", stage: "launched", audience: 776, quality: 81, staff: 6, sites: 1 }] }, { days: 31 });
  assert.match(cafe, /776 regulars of the 800/);
  assert.doesNotMatch(cafe, /grows this period|grows it by itself/);
});

test("an old save's venture faded only by the old rule is back to steady and launched", () => {
  const old = one({ kind: "app", stage: "fading", momentum: "falling", idle: 3, audience: 500 });
  assert.deepEqual([old.stage, old.momentum, old.idle], ["launched", "steady", undefined]);
  const story = one({ kind: "app", stage: "fading", momentum: "falling", audience: 500 });
  assert.deepEqual([story.stage, story.momentum], ["fading", "falling"], "one the story set fading stays so");
});

test("a company keeps its own business account: its ventures and income pay into it, their costs out of it, and money moves between it and him", () => {
  const world = { character: { businesses: [{ name: "Zandarian Corpo Ltd", account: "yes", bank: 100, income: 36500, status: "running" }, { name: "Plain Co", income: 3650, status: "running" }] } };
  const owners = venturesOwners(world, "Zandar");
  assert.deepEqual(owners.accounts, ["Zandarian Corpo Ltd"]);
  assert.deepEqual(payerOf({ owner: "Zandarian Corpo Limited" }, owners), { company: "Zandarian Corpo Ltd" });
  assert.deepEqual(payerOf({ owner: "Plain Co" }, owners), {});
  // Its own income into its account, the other's into his Fortune (none kept here: only the account is checked).
  const settled = settleCharacterPeriod(world, "Zandar", "2016-01-01", "2016-01-11");
  const corpo = companyAccountOf(settled.world.character, "Zandarian Corpo");
  assert.equal(corpo.bank, 100 + 1000);
  assert.equal(corpo.books.at(-1).text, "Income, 10 days");
  // A venture it owns: paid and charged there, never below nothing.
  let w = settled.world;
  w = withMoneyIn(w, "Zandar", { amount: 500, text: "Z Clerk, 7 days", date: "2016-01-18", company: "Zandarian Corpo" }).world;
  const out = withMoneyOut(w, "Zandar", { amount: 5000, text: "Z Clerk: running costs, 7 days", date: "2016-01-18", company: "Zandarian Corpo" });
  assert.deepEqual([out.paid, companyAccountOf(out.world.character, "Zandarian Corpo").bank], [1600, 0]);
  // Pay yourself and Put money in, as lines; and the company paying for something.
  const ops = applyCharacterOps({ businesses: [{ name: "Zandarian Corpo Ltd", account: "yes", bank: 0 }] }, readCharacterLines([
    "[CHARACTER] business money | name: Zandarian Corpo Ltd | amount: 2000 | from: him",
    "[CHARACTER] item add | name: Office desk | price: 300 | account: Zandarian Corpo Ltd",
    "[CHARACTER] spend | amount: 200 | on: servers | account: Zandarian Corpo Ltd",
    "[CHARACTER] business pay | name: Zandarian Corpo Ltd | amount: 1000 | to: him",
  ].join("\n")));
  const firm = normalizeCharacter(ops.character).businesses[0];
  assert.equal(firm.bank, 500);
  assert.equal(ops.delta, -1000, "2,000 in, 1,000 back out to him");
  // His worth counts the account at his stake; a company without one keeps no money of its own.
  assert.equal(netWorthOf({ businesses: [{ name: "Corpo", account: true, bank: 1000, stake: 50 }] }, 0).accounts, 500);
  const none = applyCharacterOps({ businesses: [{ name: "Plain Co" }] }, readCharacterLines("[CHARACTER] business money | name: Plain Co | amount: 50 | from: him"));
  assert.match(none.warnings.join(" "), /keeps no business account/);
});

test("six months: JAX runs a café and an app for a company with its own account, the time skip paying it, every week", () => {
  let world = {
    countryStats: { Zandar: { customStats: { fortune: 2000 } } },
    person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency" }], values: { fortune: 2000 } },
    character: { businesses: [{ name: "Zandarian Corpo", account: "yes", bank: 5000, status: "running" }] },
    ventures: { settings: { manager: "JAX" }, ventures: [
      { name: "Bean There", kind: "business", stage: "launched", audience: 0, quality: 70, orders: 1, price: 6, unitCost: 2, staff: 0, wage: 16000, owner: "Zandarian Corpo", auto: true, started: "2016-01-01", market: 6000 },
      { name: "Z Clerk", kind: "app", stage: "launched", audience: 0, quality: 95, crowd: true, rate: 0, subscription: 15, paying: 5, cut: 70, owner: "Zandarian Corpo", auto: true, started: "2016-01-01" },
    ] },
  };
  let from = "2016-01-01";
  const seen = [];
  for (let week = 1; week <= 26; week++) {
    const to = addGameDays(from, 7);
    const owners = venturesOwners(world, "Zandar");
    const funds = (venture) => companyAccountOf(world.character, payerOf(venture, owners).company)?.bank ?? 0;
    const was = normalizeVentures(world.ventures).ventures;
    const settled = settleVentures(world.ventures, from, to, { owners, funds });
    world = { ...world, ventures: settled.ventures };
    for (const entry of settled.payments) world = withMoneyIn(world, "Zandar", { amount: entry.amount, text: entry.name, date: to, company: entry.company }).world;
    let unpaid = 0;
    for (const entry of settled.costs) unpaid += entry.amount - withMoneyOut(world, "Zandar", { amount: entry.amount, text: entry.name, date: to, company: entry.company }).paid;
    for (const entry of settled.costs) world = withMoneyOut(world, "Zandar", { amount: entry.amount, text: entry.name, date: to, company: entry.company }).world;
    const now = normalizeVentures(world.ventures).ventures;
    const [cafe, app] = now;
    // Never shrinks, never past a quarter a month of what it had (plus what its kind finds), never past its reach.
    for (const [index, venture] of now.entries()) {
      const before = was[index].audience;
      assert.ok(venture.audience >= before, `${venture.name} week ${week}: no fade`);
      assert.ok(venture.audience - before <= before * 0.25 * 7 / 30 + 300 * 2 * 1.5 * 2 * 2 * 1.5 * 7 / 30 + 1, `${venture.name} week ${week}: no runaway`);
    }
    assert.ok(cafe.audience <= 6000);
    // Its staff follow its orders, and serve them.
    assert.equal(cafe.staff, Math.ceil((was[0].audience * 1.2) / 250));
    assert.ok(cafe.last.lost <= cafe.audience * 0.2 * 7 / 7 + 1);
    assert.equal(unpaid, 0, `week ${week}: everything paid`);
    seen.push({ week, cafe: cafe.audience, staff: cafe.staff, app: app.audience, bank: companyAccountOf(world.character, "Zandarian Corpo").bank });
    from = to;
  }
  // His own Fortune never moved: the company's account took it all.
  assert.equal(world.countryStats.Zandar.customStats.fortune, 2000);
  const last = seen.at(-1);
  assert.ok(last.app > 10000 && last.app < 200000, `Z Clerk at ${last.app}`);
  assert.ok(last.cafe > 1000 && last.staff >= 5, `Bean There at ${last.cafe} with ${last.staff} staff`);
  assert.ok(last.bank > 5000, "the account grew");
});

test("review fixes: no balance set by a line, none lost by closing an account, no free promo, no wages for nobody served, old books still earn", () => {
  // A line never sets a company's balance: money moves only by money lines.
  const corpo = { businesses: [{ name: "Corpo", account: "yes", bank: 100 }] };
  assert.equal(normalizeCharacter(applyCharacterOps(corpo, readCharacterLines("[CHARACTER] business update | name: Corpo | bank: 999999")).character).businesses[0].bank, 100);
  // An account turned off keeps what was in it, and only pays it out.
  const closed = normalizeCharacter(applyCharacterOps(corpo, readCharacterLines("[CHARACTER] business update | name: Corpo | account: no")).character).businesses[0];
  assert.deepEqual([closed.account, closed.bank], [undefined, 100]);
  const paid = applyCharacterOps({ businesses: [closed] }, readCharacterLines("[CHARACTER] business money | name: Corpo | amount: 50 | from: him\n[CHARACTER] business money | name: Corpo | amount: 100 | to: him"));
  assert.equal(paid.delta, 100);
  assert.match(paid.warnings.join(" "), /closed: it only pays out/);
  assert.equal(netWorthOf({ businesses: [closed] }, 0).accounts, 100);
  const owners = { him: ["Z"], identities: [], held: {}, accounts: [] };
  // JAX's campaign ends with its budget: a name alone would grow it as a promo does.
  const quiet = settleVentures({ settings: { manager: "JAX" }, ventures: [{ name: "A", kind: "app", stage: "launched", audience: 1000, quality: 50, rate: 0, auto: true, started: "2016-01-01", promo: "JAX's marketing", promoSpend: 5 }] }, "2016-01-01", "2016-01-31", { owners });
  assert.deepEqual([quiet.ventures.ventures[0].promo, quiet.ventures.ventures[0].promoSpend], ["", 0]);
  // JAX staffing what a capacity set by hand held back: its staff serve the orders, none paid to serve nobody.
  const cafe = settleVentures({ settings: { manager: "JAX" }, ventures: [{ name: "C", kind: "business", stage: "launched", audience: 2000, orders: 1, price: 5, capacity: 400, auto: true, started: "2016-01-01" }] }, "2016-01-01", "2016-01-08", { owners }).ventures.ventures[0];
  assert.deepEqual([cafe.capacity, capacityOf(cafe) >= 2000, cafe.last.lost], [0, true, 0]);
  // A book from before every venture had its money lines keeps earning as it did; a new one sells at its price.
  assert.equal(normalizeVentures({ ventures: [{ name: "B", kind: "book", stage: "launched", audience: 500 }] }).ventures[0].rate, 2);
  assert.equal(normalizeVentures({ ventures: [{ name: "B", kind: "book", stage: "launched", audience: 500, sale: 8, orders: 0 }] }).ventures[0].rate, null);
});

test("the Advisor creates it all when asked: a company with its account, money in and out, ventures it owns with every money line, staff, JAX", async () => {
  const { fileCharacterReply } = await import("./character.js");
  const { fileVentureReply } = await import("./ventures.js");
  // "Set up Zandarian Corpo, put £2,000 in, launch Z Clerk under it: free, a £15 business tier 5% pay, stores take
  // 30%, JAX runs it. Open Bean There under it with 3 baristas at £16k, £6 orders, then hire 2 more. Have the company
  // buy a laptop for £800 and pay me £500." Filed as the game files a reply (AI/householdFiling.js): his sheet first,
  // then his ventures.
  const reply = [
    "JAX: Done. Zandarian Corpo is registered, Z Clerk and Bean There are its, and I'm running Z Clerk.",
    "[CHARACTER] business add | name: Zandarian Corpo | kind: holding company | location: London",
    "[CHARACTER] business invest | name: Zandarian Corpo | amount: 2000",
    "[CHARACTER] item add | name: Work laptop | category: Gear | price: 800 | account: Zandarian Corpo",
    "[CHARACTER] business dividend | name: Zandarian Corpo | amount: 500",
    "[VENTURE] add | name: Z Clerk | kind: app | platform: iOS and Android | stage: launched | owned by: Zandarian Corpo | monthly: 15 | payers: 5% | cut: 70 | run by JAX: yes",
    "[VENTURE] add | name: Bean There | kind: business | platform: Hackney | stage: launched | owner: Zandarian Corpo | orders: 1 | average order: £6 | employees: 3 | salary: 16000",
    "[VENTURE] update | name: Bean There | staff: +2",
    "[VENTURE] release | name: Z Clerk | what: Business tier | date: 2016-01-10",
  ].join("\n");
  let world = { countryStats: { Zandar: { customStats: { fortune: 3000 } } }, character: {} };
  const sheet = fileCharacterReply(world, reply, { player: "Zandar", date: "2016-01-05" });
  const filed = fileVentureReply(sheet.world, sheet.reply, { date: "2016-01-05" });
  world = filed.world;
  assert.equal(filed.reply, "JAX: Done. Zandarian Corpo is registered, Z Clerk and Bean There are its, and I'm running Z Clerk.");
  const corpo = companyAccountOf(world.character, "Zandarian Corpo");
  assert.ok(corpo, "a registered company keeps its own account");
  assert.equal(corpo.bank, 2000 - 800 - 500);
  assert.equal(world.countryStats.Zandar.customStats.fortune, 3000 - 2000 + 500);
  assert.equal(normalizeCharacter(world.character).possessions[0].name, "Work laptop");
  const [clerk, bean] = normalizeVentures(world.ventures).ventures;
  assert.deepEqual([clerk.owner, clerk.subscription, clerk.paying, clerk.cut, clerk.auto, clerk.releases[0].what], ["Zandarian Corpo", 15, 5, 70, true, "Business tier"]);
  assert.deepEqual([bean.owner, bean.orders, bean.price, bean.staff, bean.wage], ["Zandarian Corpo", 1, 6, 5, 16000]);
  // Its first skip: paid into and charged to the company's account.
  const owners = venturesOwners(world, "Zandar");
  assert.deepEqual(payerOf(bean, owners), { company: "Zandarian Corpo" });
  const settled = settleVentures(world.ventures, "2016-01-05", "2016-01-12", { owners });
  assert.ok(settled.payments.every((entry) => entry.company === "Zandarian Corpo") && settled.costs.every((entry) => entry.company === "Zandarian Corpo"));
  // "Take Z Clerk back from JAX" and "let one barista go", the same way.
  const back = fileVentureReply(world, "[VENTURE] update | name: Z Clerk | auto: no\n[VENTURE] update | name: Bean There | staff: -1", { date: "2016-01-06" });
  const [c2, b2] = normalizeVentures(back.world.ventures).ventures;
  assert.deepEqual([c2.auto, b2.staff], [undefined, 4]);
  // A company named as such (no "account: no") keeps one; one the line says not to, or a plain business, does not.
  const plain = fileCharacterReply({ character: {} }, "[CHARACTER] business add | name: Corner Shop | kind: newsagent\n[CHARACTER] business add | name: Vane Holdings Ltd | account: no", { player: "Zandar", date: "2016-01-05" });
  assert.deepEqual(normalizeCharacter(plain.world.character).businesses.map((b) => Boolean(b.account)), [false, false]);
});

test("from Fate London game 2: a subscription with no share given still earns, cash never claims a company's account, and 'him — …' is his", () => {
  // The Advisor gave Scanner App "subscription: 4" and no share who pay it: the usual 5%.
  const app = one({ kind: "app", audience: 608, subscription: 4 });
  assert.equal(app.paying, 5);
  assert.equal(businessTrade(app, 30).subs, 121.6);
  assert.equal(one({ kind: "app", audience: 608 }).paying, 0);
  // Paid in cash: the AI is not told the money goes to the company's account.
  const owners = { him: ["Zandar", "Zandarian Corpo Limited"], identities: [], held: {}, accounts: ["Zandarian Corpo Limited"] };
  const cash = { name: "Scanner App", kind: "app", stage: "launched", audience: 608, subscription: 4, owner: "Zandarian Corpo Limited", cash: true };
  assert.doesNotMatch(advisorVenturesBlock({ ventures: [cash] }, { owners }), /company's own business account/);
  assert.match(advisorVenturesBlock({ ventures: [{ ...cash, cash: false }] }, { owners }), /company's own business account/);
  // An owner field that said more than who.
  assert.equal(shareOf({ owner: "him — he and JAX built the working shell today" }, owners), 1);
  assert.equal(shareOf({ owner: "his wife" }, owners), 0);
  assert.equal(shareOf({ owner: "him and Clem" }, owners) < 1, true);
});

test("a skip that gives a venture's new total decides where it ended; one that gives a change adds to the game's growth", () => {
  const app = { ventures: [{ name: "Scanner App", kind: "app", stage: "launched", audience: 608, quality: 67, started: "2016-01-01" }] };
  const total = settleVentures(app, "2016-01-11", "2016-01-18", { lines: ["venture update | name: Scanner App | audience: 990"] }).ventures.ventures[0];
  assert.equal(total.audience, 990);
  const plus = settleVentures(app, "2016-01-11", "2016-01-18", { lines: ["venture update | name: Scanner App | audience: +100"] }).ventures.ventures[0];
  assert.ok(plus.audience > 708);
});

test("from Fate London game 3: a costly product grows as its price allows, the skip may set fewer, and releases keep their own ids", async () => {
  const { growthOf, priceHold, joinCostOf } = await import("./ventures.js");
  // Pythia: invite-only, £1,500 to join and £120 a month that everyone pays.
  const pythia = { name: "Pythia", kind: "app", stage: "launched", audience: 0, quality: 77, momentum: "rising", sale: 1500, subscription: 120, paying: 100, owner: "Z Corpo", started: "2016-01-01",
    releases: [{ id: "rel-a", what: "invitation email", date: "2016-01-01", status: "out" }] };
  assert.equal(joinCostOf(pythia), 1620);
  // A free app, a £2.99 game, a 5%-paid £15 tier: as before; Pythia about a thirteenth.
  assert.equal(priceHold({ subscription: 4, paying: 5 }), 1);
  assert.equal(priceHold({ sale: 2.99 }), 1);
  assert.ok(Math.abs(priceHold(pythia) - Math.sqrt(10 / 1620)) < 1e-9);
  // Its first week, worked on every day: a few dozen members at most, never 362.
  const plans = Array.from({ length: 7 }, (_, day) => ({ date: `2016-01-0${day + 2}`, what: "Work on Pythia", status: "done" }));
  const week = settleVentures({ ventures: [pythia] }, "2016-01-01", "2016-01-08", { plans, owners: { him: ["Zandar", "Z Corpo"], identities: [], held: {}, accounts: ["Z Corpo"] } });
  const after = week.ventures.ventures[0];
  assert.ok(after.audience > 0 && after.audience <= 40, `${after.audience} members`);
  assert.ok(week.payments[0].amount < 70000);
  assert.ok(growthOf({ ...pythia, sale: 0, subscription: 0, paying: 0 }, 7).change > growthOf(pythia, 7).change * 10);
  // The skip is told a story with fewer sets the total.
  assert.match(skipVenturesBlock({ ventures: [pythia] }, { days: 7 }), /Where the story has fewer than that \(a waitlist, invitations only/);
  // Two releases whose words begin alike keep their own ids.
  const told = applyVentureOps({ ventures: [{ ...pythia, releases: [{ what: "invitation email and private application page with waitlist, sent to roughly 3,860 women", date: "2016-01-01", status: "out" }] }] },
    readVentureLines("venture update | name: Pythia | release: invitation email and private application page, 1 January | result: 37 applications", { tagged: false }), { skip: true }).ventures.ventures[0];
  assert.equal(new Set(told.releases.map((rel) => rel.id)).size, told.releases.length);
  const doubled = normalizeVentures({ ventures: [{ ...pythia, releases: [{ id: "x", what: "One", status: "out" }, { id: "x", what: "Two", status: "out" }] }] }).ventures[0];
  assert.deepEqual(doubled.releases.map((rel) => rel.id), ["x", "x-1"]);
});

test("directors: him and friends, each a salary paid from the company's own account every skip, never more than it holds", async () => {
  const { fileCharacterReply, yearlySalary } = await import("./character.js");
  let world = { countryStats: { Zandar: { customStats: { fortune: 1000 } } }, character: { identities: [{ name: "Max Vane", fortune: 0 }] } };
  const asked = fileCharacterReply(world, [
    "[CHARACTER] business add | name: Z Corpo Ltd | kind: company | director: him | role: Managing director | salary: 36500",
    "[CHARACTER] business update | name: Z Corpo Ltd | director: Clemency Ashworth | salary: 18250",
    "[CHARACTER] business update | name: Z Corpo Ltd | director: Max Vane | salary: 3650",
  ].join("\n"), { player: "Zandar", date: "2016-01-01" });
  world = asked.world;
  const corpo = companyAccountOf(world.character, "Z Corpo");
  assert.deepEqual(corpo.directors.map((d) => [d.name, d.role, d.salary]), [["him", "Managing director", 36500], ["Clemency Ashworth", "Director", 18250], ["Max Vane", "Director", 3650]]);
  assert.equal(yearlySalary(world.character), 36500);
  // £2,000 in its account: ten days pay him £1,000, Clem £500, Max Vane's account £100.
  world = { ...world, character: { ...world.character, businesses: world.character.businesses.map((b) => ({ ...b, bank: 2000 })) } };
  const paid = settleCharacterPeriod(world, "Zandar", "2016-01-01", "2016-01-11");
  assert.equal(companyAccountOf(paid.world.character, "Z Corpo").bank, 400);
  assert.equal(paid.world.countryStats.Zandar.customStats.fortune, 2000);
  assert.equal(normalizeCharacter(paid.world.character).identities[0].fortune, 100);
  // Never more than it holds: the next ten days find £400.
  const short = settleCharacterPeriod(paid.world, "Zandar", "2016-01-11", "2016-01-21");
  assert.equal(companyAccountOf(short.world.character, "Z Corpo").bank, 0);
  assert.equal(short.world.countryStats.Zandar.customStats.fortune, 2400);
  assert.match(normalizeCharacter(short.world.character).ledger.at(-1).text, /not all of it: its account ran out/);
  // A raise and a director leaving, as lines; the AI is told who they are.
  const changed = applyCharacterOps(short.world.character, readCharacterLines("[CHARACTER] business update | name: Z Corpo Ltd | director: him | salary: 50000\n[CHARACTER] business update | name: Z Corpo Ltd | remove director: Clemency Ashworth"));
  assert.deepEqual(companyAccountOf(changed.character, "Z Corpo").directors.map((d) => [d.name, d.salary]), [["him", 50000], ["Max Vane", 3650]]);
  const { characterSheetText } = await import("./character.js");
  assert.match(characterSheetText(changed.character), /directors: him \(Managing director, 50k a year\), Max Vane \(Director/);
});

// Fate London, 2026-12-15 (HazePURPLEx): the skip's events had Pythia full at 276 members while its venture line said
// 144, and the same release ("automated vetting") was filed three times, each a fresh boost.
const pythia = () => ({ ventures: [{ name: "Pythia", kind: "app", stage: "launched", audience: 48, quality: 84, momentum: "rising", sale: 1500, subscription: 120, paying: 100,
  releases: [{ id: "rel-a", what: "automatic vetting (interviews removed) — live photo, document and liveness read by machine", date: "2016-01-15", status: "out" }] }] });

test("a release told again in other words is the same release: listed once, no second boost", () => {
  const lines = ["venture update | name: Pythia | release: automated vetting (interviews removed) — live photo, document and liveness check read by machine | result: the only gate now"];
  const done = settleVentures(pythia(), "2016-01-22", "2016-01-29", { lines }).ventures.ventures[0];
  assert.equal(done.releases.length, 1);
  assert.equal(done.releases[0].what, pythia().ventures[0].releases[0].what, "its first wording kept");
  assert.equal(done.releases[0].result, "the only gate now");
  assert.equal(done.quality, 84, "no point of quality for one already out");
  // Another one is another: a second version, other words, or the same words months on.
  const more = applyVentureOps(pythia(), readVentureLines([
    "[VENTURE] release | name: Pythia | what: automated vetting v2 | date: 2016-01-20",
    "[VENTURE] release | name: Pythia | what: members' events calendar | date: 2016-01-20",
    "[VENTURE] release | name: Pythia | what: automated vetting (interviews removed) | date: 2016-06-01",
  ].join("\n"))).ventures.ventures[0];
  assert.equal(more.releases.length, 4);
});

test("the skip may cap a venture (a full room, a waitlist): market, and it grows no further until opened", () => {
  const lines = ["venture update | name: Pythia | audience: 276 | market: 276 | result: the room is full; new applicants wait"];
  const full = settleVentures(pythia(), "2016-01-22", "2016-01-29", { lines }).ventures;
  assert.deepEqual([full.ventures[0].audience, full.ventures[0].market], [276, 276]);
  const next = settleVentures(full, "2016-01-29", "2016-02-29").ventures.ventures[0];
  assert.equal(next.audience, 276, "full: no growth");
  assert.match(skipVenturesReminder(full, { days: 30, to: "2016-02-29" }), /- Pythia: 276 active users at the start, and no more by the end; full: it takes no more until the story opens it/);
  const opened = settleVentures(full, "2016-01-29", "2016-02-29", { lines: ["venture update | name: Pythia | market: 500"] }).ventures.ventures[0];
  // Opened again it is no longer held full: it finds members again, and loses those who leave (churn, 2026-12-16:
  // a £1,500 club about as many as it finds).
  assert.equal(opened.market, 500);
  assert.notEqual(growthOf(opened, 30).monthly, 0, "opened again, it moves");
  assert.ok(growthOf(opened, 30).monthly + opened.audience * churnOf(opened) > 0, "it finds members again");
  assert.match(skipVenturesBlock(pythia(), { days: 7 }), /add market: <the number it stops at>/);
});

test("the skip's last words: each venture's number now and where the game takes it, which the events use", () => {
  const said = skipVenturesReminder(pythia(), { player: "Zandar", days: 7, to: "2016-01-29" });
  assert.match(said, /^\[Zandar's Ventures' Numbers: the Story Reads Them, Never Makes Them\]\n- Pythia: 48 active users at the start, \d+ on 2016-01-29; 1,500 to buy; 120 a month, paid by every one of them;/);
  assert.match(said, /no new version comes out \(the last was "automatic vetting/);
  assert.match(said, /its venture update line giving that same number as its new total/);
  assert.equal(skipVenturesReminder({ ventures: [{ name: "Idea", kind: "app", stage: "idea" }] }, { days: 7 }), "", "nothing out yet, nothing to count");
});

// Fate London game 4 (HazePURPLEx, 2026-12-15): the Advisor made him director by his own name, "director: Zandar
// Zandarian", and his salary left the company's account for nobody; the phone's Bank app counted neither it nor rent.
test("him as director by his own name: filed as him, paid into his Fortune, and counted on both screens", async () => {
  const { fileCharacterReply, yearlyMoney } = await import("./character.js");
  const player = "Zandar Zandarian";
  let world = { countryStats: { [player]: { customStats: { fortune: 1000 } } }, character: {} };
  world = fileCharacterReply(world, "[CHARACTER] business add | name: Zandarian Corpo | kind: holding company | director: Zandar Zandarian | salary: 6000", { player, date: "2016-01-01" }).world;
  assert.deepEqual(companyAccountOf(world.character, "Zandarian Corpo").directors.map((d) => d.name), ["him"]);
  // A save filed before, with his name kept: paid all the same.
  const before = { ...world, character: { ...world.character, businesses: world.character.businesses.map((b) => ({ ...b, bank: 12455.7, directors: [{ name: "Zandar Zandarian", role: "Director", salary: 6000 }] })),
    regular: [{ name: "Rent and bills", kind: "cost", amount: 640, every: "month", from: "2016-01-01" }] } };
  const paid = settleCharacterPeriod(before, player, "2016-01-15", "2016-01-22");
  assert.equal(companyAccountOf(paid.world.character, "Zandarian Corpo").bank, 12340.63);
  assert.match(normalizeCharacter(paid.world.character).ledger.map((line) => line.text).join("\n"), /Salary from Zandarian Corpo, 7 days/);
  assert.equal(paid.world.countryStats[player].customStats.fortune, Math.round((1000 + 115.07 - 147.29) * 100) / 100, "his Fortune got it, less the week's rent");
  const year = yearlyMoney(before.character, player);
  assert.equal(year.in, 6000);
  assert.ok(year.out >= 640 * 12 - 1, "rent and bills counted");
});

// Fate London game 4 (HazePURPLEx, 2026-12-15): Zandarian Corpo's line said "worth £0 · income £0 a year · setting up"
// while Z Chaser paid it £7,000 a month.
test("a company's line: its ventures' income counted, running from its first takings", async () => {
  const { companyMonthly, companyVentures } = await import("./ventures.js");
  const record = { ventures: [{ name: "Z Chaser", kind: "app", stage: "launched", audience: 1000, subscription: 10, paying: 50, cut: 97, owner: "Zandarian Corpo Ltd" }, { name: "Mine", kind: "app", stage: "launched", audience: 10, owner: "him" }] };
  const owned = companyVentures(record, "Zandarian Corpo");
  assert.deepEqual(owned.map((v) => v.name), ["Z Chaser"], "however its ending is written");
  const { monthlyIncome } = await import("./ventures.js");
  assert.equal(companyMonthly(owned), monthlyIncome(owned[0]) - owned[0].costs);
  assert.ok(companyMonthly(owned) > 4800, "its subscriptions and ads");
  let world = { countryStats: { Zandar: { customStats: { fortune: 100 } } }, character: { businesses: [{ name: "Zandarian Corpo", kind: "holding company", status: "setting up", account: true }] } };
  world = withMoneyIn(world, "Zandar", { amount: 5000, text: "Z Chaser, 7 days", date: "2016-01-08", company: "Zandarian Corpo" }).world;
  assert.equal(companyAccountOf(world.character, "Zandarian Corpo").status, "running");
  assert.equal(companyAccountOf(world.character, "Zandarian Corpo").bank, 5000);
});

// 23,400 users and a Version 1.3 in the story, 18,865 and none on the card: "the story doesn't seem to pull from the app
// and just makes its own thing up" (HazePURPLEx, 2026-12-17).
test("the story is told the very figures the period ends on, whatever else its lines bring", () => {
  const app = () => ({ settings: { manager: "JAX" }, ventures: [{ name: "Z-Tutor", kind: "app", stage: "launched", audience: 17129, quality: 93, crowd: true, momentum: "rising", subscription: 5, paying: 100, cut: 70, costs: 300, staff: 3, wage: 34000, marketing: "heavy", auto: true, started: "2016-01-09", updated: "2016-02-06" }] });
  const told = skipVenturesReminder(app(), { player: "Zandar", days: 7, to: "2016-02-19" });
  const figure = Number(told.match(/at the start, ([\d,]+) on 2016-02-19/)[1].replace(/,/g, ""));
  const end = (...lines) => settleVentures(app(), "2016-02-12", "2016-02-19", { lines }).ventures.ventures[0];
  assert.equal(end().audience, figure);
  assert.equal(end("venture update | name: Z-Tutor | quality: 60 | momentum: falling").audience, figure, "a line with no number leaves it there");
  assert.equal(end("venture update | name: Z-Tutor | release: Version 1.3").audience, figure);
  assert.equal(end("venture update | name: Z-Tutor | audience: -500").audience, figure - 500);
  for (const said of ["23,400", "23,400 active users", "~23,400", "about 23.4k", "17,129 → 23,400", "23,400 (a record)"]) assert.equal(end(`venture update | name: Z-Tutor | audience: ${said}`).audience, 23400, said);
  assert.equal(end("[VENTURE] update | name: Z-Tutor | audience: 23,400").audience, 23400, "tagged as the Advisor's");
  assert.equal(end("venture update | Z-Tutor | audience: 23,400").audience, 23400, "its name with no label");
  assert.equal(end("venture update | name: Z-Tutor | audience: soaring").audience, figure, "no number in it: the game's stands");
});

// Tiers and releases that matter (HazePURPLEx, 2026-12-17).
test("price tiers: set in one line, kept with their people, and paid by each", async () => {
  const { monthlyIncome, withVenture } = await import("./ventures.js");
  const { tierUsers } = await import("./ventureTiers.js");
  const file = (record, ...lines) => applyVentureOps(record, readVentureLines(lines.join("\n")), { date: "2016-02-12" }).ventures;
  const one = (record) => record.ventures[0];
  const fresh = file({}, "[VENTURE] add | name: Z-Tutor | kind: app | stage: launched | audience: 1000");
  assert.deepEqual(one(fresh).tiers.map(({ name, price }) => [name, price]), [["Free", 0], ["Premium", 5]], "a new app starts with the usual two");
  const three = file(fresh, "[VENTURE] update | name: Z-Tutor | tiers: Free 0, Premium 6, Pro 12");
  assert.deepEqual(one(three).tiers.map(({ name, price }) => [name, price]), [["Free", 0], ["Premium", 6], ["Pro", 12]]);
  assert.equal(one(three).tiers[1].share, one(fresh).tiers[1].share, "Premium keeps its people");
  assert.equal(tierUsers(one(three).tiers, 1000).reduce((sum, tier) => sum + tier.users, 0), 1000);
  // A save from before: everyone paying is one tier, some of them paying is a free one and a paid one; the money the same.
  const all = withVenture({}, { name: "A", kind: "app", stage: "launched", audience: 18865, subscription: 5, paying: 100, cut: 70, rate: 0 });
  assert.deepEqual(one(all).tiers, [{ name: "Subscription", price: 5, share: 100 }]);
  assert.equal(monthlyIncome(one(all)), 66027.5);
  const some = withVenture({}, { name: "B", kind: "app", stage: "launched", audience: 10000, subscription: 3.99, paying: 5, rate: 0 });
  assert.equal(monthlyIncome(one(some)), 1995);
  assert.equal(one(file(some, "[VENTURE] update | name: B | paying: 20")).paying, 20);
  // A café and a consultancy are paid as they were.
  assert.equal(one(file({}, "[VENTURE] add | name: C | kind: cafe")).tiers, undefined);
});

test("a release brings what the story was told it would, and the word of it lasts", () => {
  const app = (size, quality = 93) => ({ ventures: [{ name: "Z-Tutor", kind: "app", stage: "launched", audience: 18865, started: "2016-01-01", quality, tiers: [{ name: "Free", price: 0 }, { name: "Premium", price: 5, share: 4 }], releases: size ? [{ id: "rel-1", what: "Version 2", date: "2016-02-18", status: "planned", size }] : [] }] });
  const settle = (record, from = "2016-02-12", to = "2016-02-19") => settleVentures(record, from, to);
  const quiet = settle(app()).ventures.ventures[0];
  const fix = settle(app("fix")).ventures.ventures[0];
  const big = settle(app("big")).ventures.ventures[0];
  assert.ok(big.audience > fix.audience && fix.audience > quiet.audience, "a big version brings more than a fix");
  assert.ok(big.last.up > quiet.last.up, "and moves more up a tier");
  assert.ok(big.releases[0].did.users > 0 && big.buzz > 0);
  const told = skipVenturesReminder(app("big"), { days: 7, to: "2016-02-19" });
  assert.ok(told.includes(big.audience.toLocaleString("en-GB")) && told.includes(`+${big.releases[0].did.users.toLocaleString("en-GB")}`), told);
  const later = settle({ ventures: [big] }, "2016-02-19", "2016-02-26").ventures.ventures[0];
  const hushed = settle({ ventures: [{ ...big, buzz: 0 }] }, "2016-02-19", "2016-02-26").ventures.ventures[0];
  assert.ok(later.audience > hushed.audience && later.buzz < big.buzz, "good press grows it, and fades");
  // A poor one's big version can go badly.
  const verdicts = new Set(Array.from({ length: 40 }, (_, n) => settle({ ventures: [{ ...app("big", 20).ventures[0], releases: [{ id: `rel-${n}`, what: "V", date: "2016-02-18", status: "planned", size: "big" }] }] }).ventures.ventures[0].releases[0].did.verdict));
  assert.ok(verdicts.has("flop"));
});
