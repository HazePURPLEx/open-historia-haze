/*! Open Historia — his deals and what he has settled: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/deals.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { acceptDeal, advisorDealsBlock, applyDealOps, counterDeal, dealsWithText, decisionsBlock, fileDealReply, findDeal, monthlyOf, normalizeDeals, pickUp, readDealLines, settleDeals, skipDealsBlock, walkAway, withDealsPaid } from "./deals.js";
import { fortuneOf } from "./character.js";

// The Booking.com deal of HazePURPLEx's save (2026-12-17), as its two papers had it.
const BOOKING = `JAX reads it out.
[DEAL] add | with: Booking.com (Gillian Tans) | about: a pilot of Z-Booking | venture: Z-Booking | into: Z Corpo
[DEAL] term | with: Booking.com | point: Market | his: UK only | theirs: UK and Ireland
[DEAL] term | with: Booking.com | point: Exclusive | his: none, one quarter | theirs: 12 months
[DEAL] offer | with: Booking.com | from: him | rate: 25p | per: redeemed trip | volume: 4,000
[DEAL] offer | with: Booking.com | from: them | rate: £0.18 | per: redeemed trip | volume: 4000
[DEAL] update | with: Booking.com | turn: him | next: 2016-02-25, the call: his answer on each line
[DECISION] add | what: Z-Parley is never free: £5 a month Base, £15 Premium`;
const T = "2016-02-24";
const filed = () => fileDealReply({}, BOOKING, { date: T });
const one = (record) => normalizeDeals(record).deals[0];
const skip = (record, lines, date = "2016-03-01") => applyDealOps(record, readDealLines(lines, { tagged: false }), { date, skip: true });

test("a deal is kept as each side put it, and told back plainly", () => {
  const { world, notes, reply } = filed();
  assert.equal(reply, "JAX reads it out.");
  const deal = one(world.deals);
  assert.equal(normalizeDeals(world.deals).deals.length, 1, "one deal, however its other lines name them");
  assert.deepEqual([deal.status, deal.turn, deal.next, deal.into], ["talking", "him", { date: "2016-02-25", what: "the call: his answer on each line" }, "Z Corpo"]);
  assert.deepEqual([deal.offers.his.rate, deal.offers.theirs.rate, monthlyOf(deal.offers.his), monthlyOf(deal.offers.theirs)], [0.25, 0.18, 1000, 720]);
  assert.ok(notes.some((note) => /Deal opened with Booking\.com/.test(note)) && notes.some((note) => /^Settled: Z-Parley is never free/.test(note)));
  const told = advisorDealsBlock(world.deals, { player: "Zandar" });
  assert.match(told, /TALKING, nothing signed\. It is his move\. Next: 2016-02-25/);
  assert.match(told, /Exclusive: his none, one quarter; theirs 12 months \[APART\]/);
  assert.match(told, /Money: his 0\.25 per redeemed trip, about 4,000 a month; theirs 0\.18/);
  assert.match(dealsWithText(world.deals, "Gillian Tans"), /keep to what you have said/);
  assert.equal(dealsWithText(world.deals, "Clemency Ashworth"), "");
  assert.deepEqual(normalizeDeals(world.deals), world.deals, "kept as it is");
});

test("a next step whose day has been is not told as due again at every skip after (B-57)", () => {
  const { world } = filed(), pay = (from, to, w = world) => withDealsPaid(w, "P1", from, to).world, due = /Due in it: 2016-02-25/;
  assert.match(skipDealsBlock(world.deals, { player: "Zandar", from: T, to: "2016-03-02" }), due, "told in the skip that reaches it");
  const later = pay(T, "2016-03-02"), deal = one(later.deals);
  assert.equal(deal.next, undefined);
  assert.ok(deal.history.some((row) => row.date === "2016-02-25" && /^Due: the call/.test(row.text)), JSON.stringify(deal.history));
  assert.equal(deal.turn, "him", "and it's still his move");
  assert.doesNotMatch(skipDealsBlock(later.deals, { player: "Zandar", from: "2016-03-02", to: "2016-04-02" }), due);
  // One that is over has nothing more due in it.
  const off = pay(T, "2016-03-02", { ...world, deals: skip({ ...world.deals, deals: world.deals.deals.map((row) => ({ ...row, status: "off" })) }, "").deals });
  assert.ok(!one(off.deals).history.some((row) => /^Due:/.test(row.text)));
  // One still to come stays, and what the skip itself said of it says enough.
  assert.deepEqual(one(pay("2016-02-20", "2016-02-24").deals).next, one(world.deals).next);
  const told = skip(world.deals, "deal update | with: Booking.com | did: held the call", "2016-02-25").deals;
  assert.equal(one(pay(T, "2016-03-02", { ...world, deals: told }).deals).history.filter((row) => /^Due:/.test(row.text)).length, 0);
});

test("only he signs: never a time skip, nor lines read back off a story", () => {
  const { world } = filed();
  for (const line of ["deal update | with: Booking.com | status: accepted", "deal update | with: Booking.com | they accept: yes"]) {
    const after = skip(world.deals, line);
    assert.deepEqual([one(after.deals).status, one(after.deals).ready], ["talking", true], "they said yes, and it waits for him");
    assert.deepEqual([one(after.deals).terms[1].theirs, one(after.deals).offers.theirs.rate, one(after.deals).next], ["none, one quarter", 0.25, undefined], "to what he asked");
  }
  const moved = skip(world.deals, "deal term | with: Booking.com | point: Market | his: the whole world | theirs: UK only\ndeal offer | with: Booking.com | rate: 0.22 | per: redeemed trip");
  const deal = one(moved.deals);
  assert.deepEqual(deal.terms[0], { point: "Market", his: "UK only", theirs: "UK only" }, "his side is never a skip's to write");
  assert.deepEqual([deal.offers.his.rate, deal.offers.theirs.rate, deal.turn], [0.25, 0.22, "him"]);
  const checked = fileDealReply(world, "[DEAL] update | with: Booking.com | status: accepted", { date: T, maySign: false });
  assert.equal(one(checked.world.deals).status, "talking");
  assert.ok(checked.warnings.some((note) => /Only you do that/.test(note)));
  assert.equal(one(skip(world.deals, "deal update | with: Booking.com | status: off").deals).status, "off", "they may pull out");
  assert.equal(normalizeDeals(skip(world.deals, "deal add | with: TUI | about: in their app").deals).deals.length, 2, "somebody may put one to him");
});

test("he accepts, counters or walks away, and it is kept as he did it", () => {
  const { world } = filed();
  const id = one(world.deals).id;
  const theirs = one(acceptDeal(world.deals, id, { date: "2016-02-25" }));
  assert.deepEqual([theirs.status, theirs.signed, theirs.pay.rate, theirs.terms[1].his], ["accepted", "2016-02-25", 0.18, "12 months"]);
  const ready = skip(world.deals, "deal update | with: Booking.com | they accept: yes").deals;
  const his = one(acceptDeal(ready, id, { date: "2016-03-02" }));
  assert.deepEqual([his.pay.rate, his.terms[1].theirs], [0.25, "none, one quarter"], "they had said yes to his");
  const countered = one(counterDeal(world.deals, id, { date: T, terms: [{ point: "Exclusive", his: "three months" }], offer: { rate: 0.22, per: "redeemed trip", volume: 4000 } }));
  assert.deepEqual([countered.turn, countered.terms[1].his, countered.offers.his.rate], ["them", "three months", 0.22]);
  assert.match(countered.history.at(-1).text, /He countered: Exclusive: three months/);
  assert.equal(one(walkAway(world.deals, id, { date: T })).status, "declined");
  const said = fileDealReply(world, "[DEAL] update | with: Booking.com | status: walked away", { date: T });
  assert.equal(one(said.world.deals).status, "declined");
  const again = fileDealReply(said.world, "[DEAL] add | with: Booking.com (Gillian Tans) | about: a new try", { date: "2016-05-01" });
  assert.equal(normalizeDeals(again.world.deals).deals.length, 2, "a new one after the old");
  assert.equal(findDeal(again.world.deals, { with: "Booking.com" }).about, "a new try");
});

test("a signed one pays for the days it stood, once on signing, and runs out", () => {
  const { world } = filed();
  let record = acceptDeal(counterDeal(world.deals, one(world.deals).id, { offer: { once: 5000, amount: 1200, every: "quarter", rate: 0.25, per: "trip", volume: 4000 } }), one(world.deals).id, { date: "2016-02-25", on: "his" });
  record = { ...record, deals: record.deals.map((deal) => ({ ...deal, ends: "2016-05-25" })) };
  const first = settleDeals(record, "2016-02-20", "2016-03-06");
  const monthly = 400 + 1000;
  assert.equal(first.payments[0].days, 10, "from the day he signed");
  assert.ok(Math.abs(first.payments[0].amount - (5000 + (monthly * 10) / 30.4375)) < 0.02, String(first.payments[0].amount));
  assert.equal(first.payments[0].into, "Z Corpo");
  const second = settleDeals(first.deals, "2016-03-06", "2016-06-30");
  assert.equal(second.payments[0].days, 80, "to its last day, and the signing paid once");
  assert.equal(one(second.deals).status, "ended");
  assert.deepEqual(settleDeals(second.deals, "2016-06-30", "2016-07-30").payments, []);
  assert.deepEqual(settleDeals(world.deals, "2016-02-20", "2016-03-06").payments, [], "nothing is paid before he signs");
  const volume = skip(first.deals, "deal update | with: Booking.com | volume: 8000");
  assert.equal(one(volume.deals).pay.volume, 8000);
});

test("what he has settled is read whole, changed only by number or word, and never twice", () => {
  const { world } = filed();
  const more = fileDealReply(world, "[DECISION] add | what: No investors\n[DECISION] add | what: no investors\n[DECISION] add | what: ", { date: T });
  assert.deepEqual(normalizeDeals(more.world.deals).decisions.map((entry) => entry.what), ["Z-Parley is never free: £5 a month Base, £15 Premium", "No investors"]);
  const told = decisionsBlock(more.world.deals, { player: "Zandar" });
  assert.match(told, /1\. Z-Parley is never free: £5 a month Base, £15 Premium\n2\. No investors/);
  const changed = fileDealReply(more.world, "[DECISION] change | number: 2 | what: No investors before 2017", { date: T });
  assert.equal(normalizeDeals(changed.world.deals).decisions[1].what, "No investors before 2017");
  assert.equal(normalizeDeals(fileDealReply(changed.world, "[DECISION] remove | number: 1", { date: T }).world.deals).decisions.length, 1);
  assert.equal(decisionsBlock({}, { grammar: false }), "", "a skip of a game with none is told nothing");
});

test("a skip is told what is due, and that he does nothing himself", () => {
  const { world } = filed();
  const told = skipDealsBlock(world.deals, { player: "Zandar", to: "2016-03-01" });
  assert.match(told, /Due in it: 2016-02-25, Booking\.com/);
  assert.match(told, /Zandar signs, refuses, counters or concedes nothing/);
  assert.equal(skipDealsBlock({}, {}), "");
});

test("its money goes where it says, else where its venture is paid, else to him", async () => {
  const { withDealsPaid } = await import("./deals.js");
  const { companyAccountOf, normalizeCharacter } = await import("./character.js");
  const character = normalizeCharacter({ businesses: [{ name: "Z Corpo", status: "running", account: true, bank: 100 }] });
  const ventures = { ventures: [{ name: "Z-Booking", kind: "app", stage: "launched", owner: "Z Corpo" }] };
  const deal = (into, venture = "") => ({ deals: [{ with: "Booking.com", status: "accepted", signed: "2016-01-01", into, venture, pay: { amount: 700, every: "week" } }] });
  for (const deals of [deal("Z Corpo"), deal("", "Z-Booking")]) {
    const { world, notes } = withDealsPaid({ character, ventures, deals }, "Zandar", "2016-02-01", "2016-02-08");
    assert.equal(companyAccountOf(world.character, "Z Corpo").bank, 800, notes.join());
  }
  const used = (stage) => withDealsPaid({ character, ventures: { ventures: [{ ...ventures.ventures[0], stage }] }, deals: { deals: [{ with: "Booking.com", status: "accepted", signed: "2016-01-01", venture: "Z-Booking", pay: { rate: 0.25, per: "trip", volume: 4000 } }] } }, "Zandar", "2016-02-01", "2016-02-08").world;
  assert.equal(companyAccountOf(used("building").character, "Z Corpo").bank, 100, "nobody uses what is not out");
  assert.ok(companyAccountOf(used("launched").character, "Z Corpo").bank > 300);
  const his = withDealsPaid({ character, ventures, person: { stats: [{ key: "fortune", label: "Fortune", value: 10 }] }, deals: deal("himself", "Z-Booking") }, "Zandar", "2016-02-01", "2016-02-08");
  assert.equal(companyAccountOf(his.world.character, "Z Corpo").bank, 100);
});

test("the Advisor discusses terms without signing and only a reviewed operation may file a deal", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const main = read("../Game/AI/main.jsx");
  assert.match(main, /powersLast, dealsDirective, settledLast, voicesLast\]/);
  // Conversation may now reach the transaction writer. Test authority at
  // that boundary instead of requiring every reply to be discussion-only.
  const { createAdvisorFiler } = await import("../Game/AI/householdFiling.js");
  const initial = filed().world;
  let saved = initial;
  const file = createAdvisorFiler({
    campaign: () => "fixture", busy: () => false, shared: () => false,
    readGame: async () => ({ country:"P1", gameDate:T, round:1 }),
    mutate: async apply => {
      const next = await apply(saved);
      if (next) saved = next;
      return next;
    },
  });
  const request = (asked,line) => ({
    campaign:"fixture", turnId:"negotiation", speaker:"chief", threadId:"chief",
    player:"P1", date:T, round:1, guard:()=>true, asked,
    steps:[{ id:"terms", text:asked, lines:[line] }],
  });
  const accept = "[DEAL] update | with: Booking.com | status: accepted";
  const offer = "[DEAL] term | with: Booking.com | point: Market | his: France only";
  for (const line of [accept,offer]) {
    assert.equal((await file(request("What if I accept the Booking.com deal?",line))).saved,false);
    assert.equal(saved,initial);
    assert.equal(one(saved.deals).status,"talking");
  }
  const edit = request("Change my Booking.com market term to France only.",offer);
  assert.equal((await file(edit)).saved,false);
  const receipt = await file({...edit,authorize:(step,line)=>step.id==="terms" && line===offer});
  assert.ok(receipt.saved,JSON.stringify(receipt));
  assert.equal(one(saved.deals).terms[0].his,"France only");
  assert.equal(one(saved.deals).status,"talking");
  // Every Advisor reply filed outside the order executor carries what he said, so a question about a deal (or a
  // purchase) is held for his go-ahead (the politics QA, 2026-12-20). The rest are his own typed lines, and the missed
  // records check, which files only what a reply already told as done.
  for (const [call] of main.matchAll(/fileHouseholdReply\((?:written|extra|text), \{ advisor: true[^}]*\}/g))
    assert.match(call, /asked|source/, call);
  assert.match(read("../Game/AI/householdFiling.js"), /fileDealReply\(made\.world, made\.reply, \{ date, player, leader: [^}]*maySign: mayLaunch, skip: fromSkip \}\)/);
  const { world } = filed();
  const back = fileDealReply(world, "[DEAL] term | with: Booking.com | point: Market | his: the moon\n[DEAL] update | with: Booking.com | status: accepted\n[DECISION] add | what: everything is free", { date: T, skip: true });
  assert.deepEqual([one(back.world.deals).terms[0].his, one(back.world.deals).status, normalizeDeals(back.world.deals).decisions.length], ["UK only", "talking", 1]);
});

// --- One payment, and money that does not say how often (the business plan, Agent 4; invented data) ---------------
const settleWorld = (deals) => ({ countryStats: { P: { customStats: { fortune: 0 } } }, character: { settings: { fortuneStat: "fortune" } }, deals });
const paidTo = (deals, from, to) => withDealsPaid(settleWorld(deals), "P", from, to);
const signedOne = (offer, id = "deal-1") => acceptDeal({ deals: [{ id, with: "Acme Buyers", status: "talking", turn: "him", terms: [], offers: { theirs: offer }, history: [] }] }, id, { date: "2016-01-01" });

test("£30,000 kept as once or one-off is paid on signing and never again, over two months", () => {
  for (const every of ["once", "one-off", "One-off"]) {
    const deals = signedOne({ amount: 30000, every });
    const pay = normalizeDeals(deals).deals[0].pay;
    assert.deepEqual([pay.once, pay.amount], [30000, 0], every);
    const first = paidTo(deals, "2016-01-01", "2016-01-31");
    assert.equal(fortuneOf(first.world, "P"), 30000);
    const second = withDealsPaid(first.world, "P", "2016-01-31", "2016-03-01");
    assert.equal(fortuneOf(second.world, "P"), 30000, "the second month pays nothing");
    const retried = withDealsPaid(second.world, "P", "2016-01-31", "2016-03-01");
    assert.equal(fortuneOf(retried.world, "P"), 30000, "a retried window pays nothing either");
  }
});

test("a genuine monthly contract pays each month, and stops at its end", () => {
  const deals = signedOne({ amount: 1000, every: "month" });
  const ended = { deals: [{ ...normalizeDeals(deals).deals[0], ends: "2016-03-01" }] };
  const run = paidTo(ended, "2016-01-01", "2016-04-01");
  assert.equal(Math.round(fortuneOf(run.world, "P")), 1971, "January and February, then nothing");
  assert.equal(normalizeDeals(run.world.deals).deals[0].status, "ended");
});

test("a new amount said with no schedule, or one the game cannot read, waits: never a month's pay, never signed", () => {
  for (const line of ["[DEAL] offer | with: Acme Buyers | from: them | amount: 300000", "[DEAL] offer | with: Acme Buyers | from: them | amount: 300000 | every: when the board meets"]) {
    const record = applyDealOps({ deals: [] }, readDealLines(`[DEAL] add | with: Acme Buyers | about: seed investment\n${line}`), { date: "2016-01-25" }).deals;
    const deal = normalizeDeals(record).deals[0];
    assert.equal(deal.offers.theirs.every, "unclear");
    assert.equal(monthlyOf(deal.offers.theirs), 0);
    assert.match(advisorDealsBlock(record), /300,000 \(how often not yet said\)/);
    const tried = applyDealOps(record, readDealLines("[DEAL] update | with: Acme Buyers | status: accepted | terms: theirs"), { date: "2016-01-26" });
    assert.equal(normalizeDeals(tried.deals).deals[0].status, "talking");
    assert.match(tried.warnings.join(" "), /how often/);
  }
  // Said plainly, it signs and pays as said.
  const plain = applyDealOps({ deals: [] }, readDealLines("[DEAL] add | with: Acme Buyers\n[DEAL] offer | with: Acme Buyers | from: them | amount: 300000 | every: once"), { date: "2016-01-25" }).deals;
  const signed = applyDealOps(plain, readDealLines("[DEAL] update | with: Acme Buyers | status: accepted | terms: theirs"), { date: "2016-01-26" }).deals;
  assert.equal(normalizeDeals(signed).deals[0].pay.once, 300000);
});

test("an old deal's saved schedule stands as saved: a stored month is still a month", () => {
  const old = normalizeDeals({ deals: [{ id: "deal-old", with: "Acme Buyers", status: "accepted", signed: "2015-12-01", terms: [], offers: {}, pay: { amount: 500, every: "month" }, history: [] }] });
  assert.deepEqual([old.deals[0].pay.every, monthlyOf(old.deals[0].pay)], ["month", 500]);
});

test("refusing an open deal pays nothing, and walking away twice changes nothing more", () => {
  const record = { deals: [{ id: "deal-r", with: "Acme Buyers", status: "talking", turn: "him", terms: [], offers: { theirs: { amount: 30000, every: "once" } }, history: [] }] };
  const walked = walkAway(record, "deal-r", { date: "2016-01-05" });
  assert.equal(normalizeDeals(walked).deals[0].status, "declined");
  assert.deepEqual(walkAway(walked, "deal-r", { date: "2016-01-06" }), normalizeDeals(walked));
  assert.equal(fortuneOf(paidTo(walked, "2016-01-01", "2016-03-01").world, "P"), 0);
});

test("a reply that signs before giving its terms: they are read first, then it signs (HazePURPLEx's 6.6 save)", () => {
  const record = { deals: [{ id: "deal-n", with: "Imogen Hale", status: "talking", turn: "him", terms: [], offers: {}, history: [] }] };
  const ops = readDealLines([
    "[DEAL] update | with: Imogen Hale | status: accepted | terms: theirs",
    "[DEAL] term | with: Imogen Hale | point: Equity | his: 10% of Example AI Ltd | theirs: signed as offered",
    "[DEAL] term | with: Imogen Hale | point: Board | his: a separate board seat | theirs: she accepts it",
  ].join("\n"));
  const deal = normalizeDeals(applyDealOps(record, ops, { date: "2016-03-04" }).deals).deals[0];
  assert.equal(deal.status, "accepted");
  assert.deepEqual(deal.terms.map((term) => [term.point, term.his]), [["Equity", "signed as offered"], ["Board", "she accepts it"]]);
});

test("someone on his company's payroll is paid there, never by a signed deal as well", () => {
  const deals = { deals: [{ id: "deal-n", with: "Imogen Hale", status: "accepted", signed: "2016-03-04", turn: "him", terms: [], offers: {}, pay: { amount: 300000, every: "year" }, history: [] }] };
  const firm = (salary) => ({ businesses: [{ id: "biz-2", name: "Example AI Ltd", stake: 90, account: true, bank: 1000, directors: [{ name: "Imogen Hale", role: "CEO", salary }] }] });
  const paid = (character) => withDealsPaid({ deals, character }, "Zandar Zandarian", "2016-03-04", "2016-03-11").notes.filter((note) => note.startsWith("Imogen"));
  assert.deepEqual(paid(firm(300000)), [], "her salary is the company's");
  assert.equal(paid(firm(0)).length, 1, "with no salary there, the deal pays as it always did");
});

test("a recurring payment covers only days not previously settled after reload", () => {
  const deal = {id:"regular",with:"Studio",status:"accepted",signed:"2016-01-01",pay:{amount:70,every:"week"}};
  const a = settleDeals({deals:[deal]},"2016-01-01","2016-01-08");
  assert.equal(a.payments[0].amount,70);
  const saved = JSON.parse(JSON.stringify(a.deals));
  assert.deepEqual(settleDeals(saved,"2016-01-01","2016-01-08").payments,[]);
  assert.equal(settleDeals(saved,"2016-01-01","2016-01-10").payments[0].amount,20);
});

test("a schedule is a count and a unit: every 3 months is paid every 3 months (B-6)", () => {
  const signedAt = (every) => applyDealOps({ deals: [] }, readDealLines(`[DEAL] add | with: Bupa\n[DEAL] offer | with: Bupa | from: them | amount: 3000 | every: ${every}\n[DEAL] update | with: Bupa | status: accepted`), { date: "2016-01-01" }).deals;
  const inAYear = (every) => Math.round(fortuneOf(paidTo(signedAt(every), "2016-01-01", "2017-01-01").world, "P") / 3000);
  for (const [every, times] of [["month", 12], ["3 months", 4], ["every 3 months", 4], ["quarterly", 4], ["six months", 2], ["half-yearly", 2], ["2 weeks", 26], ["two weeks", 26], ["fortnight", 26], ["every other week", 26], ["a week", 52], ["annually", 1], ["monthly for 12 months", 12], ["month (in arrears)", 12], ["per calendar month", 12]]) assert.equal(inAYear(every), times, every);
  // One that could mean two things, or says no unit, is held and never signed.
  for (const every of ["biweekly", "twice a month", "every 1st of the month", "0 weeks"]) {
    const [deal] = normalizeDeals(signedAt(every)).deals;
    assert.deepEqual([deal.status, deal.offers.theirs.every], ["talking", "unclear"], every);
  }
  // Kept through a save, said in words, and changed by a later line.
  const kept = normalizeDeals(JSON.parse(JSON.stringify(normalizeDeals(signedAt("3 months")))));
  assert.deepEqual([kept.deals[0].pay.every, kept.deals[0].pay.count, monthlyOf(kept.deals[0].pay)], ["month", 3, 1000]);
  assert.match(advisorDealsBlock(kept), /3,000 every 3 months/);
  const open = applyDealOps({ deals: [] }, readDealLines("[DEAL] add | with: Bupa\n[DEAL] offer | with: Bupa | from: them | amount: 3000 | every: 3 months\n[DEAL] offer | with: Bupa | from: them | every: month"), { date: "2016-01-01" }).deals;
  assert.equal(monthlyOf(normalizeDeals(open).deals[0].offers.theirs), 3000);
});

// "Should business talks nobody touches for a year go quiet?" "Yes" (HazePURPLEx, 2026-12-24 13:23).
const lines = (text) => readDealLines(text);
const TALKS = { deals: [
  { id: "a", with: "Halden Freight", about: "Six loaders", status: "talking", turn: "him", ready: true, started: "2016-03-01", terms: [{ point: "Price", his: "£9,000", theirs: "£8,000" }], offers: { his: { once: 9000 } }, history: [{ date: "2016-05-02", text: "They wrote again" }] },
  { id: "b", with: "Deane", about: "A depot", status: "accepted", signed: "2016-03-01", pay: { amount: 100, every: "month" }, started: "2016-02-01" },
] };
test("talks nobody touches for a year go quiet, and what is signed doesn't", () => {
  const still = settleDeals(TALKS, "2017-04-02", "2017-05-01").deals;
  assert.equal(still.deals[0].status, "talking");
  const after = settleDeals(still, "2017-05-01", "2017-05-02").deals, [quiet, signed] = after.deals;
  assert.deepEqual([quiet.status, quiet.ready, quiet.next, quiet.history.at(-1)], ["quiet", undefined, undefined, { date: "2017-05-02", text: "It went quiet" }]);
  assert.deepEqual([quiet.terms, quiet.offers], [normalizeDeals(TALKS).deals[0].terms, normalizeDeals(TALKS).deals[0].offers], "kept as they stood");
  assert.equal(signed.status, "accepted");
  // Told to nobody but in one line to the Advisor, and less than while it was open.
  assert.ok(!skipDealsBlock(after, { to: "2017-06-01" }).includes("Halden"));
  assert.equal(dealsWithText(after, "Halden Freight"), "");
  assert.ok(advisorDealsBlock(after).includes("Halden Freight, Six loaders") && !advisorDealsBlock(after).includes("£9,000"));
  assert.ok(advisorDealsBlock(after).length < advisorDealsBlock(still).length);
});
test("a day due ahead, a word in the chat or the other side's move keeps talks open, and an investor's copy has its own day", () => {
  const with_ = (more) => settleDeals({ deals: [{ ...TALKS.deals[0], ...more }] }, "2017-06-01", "2017-07-01").deals.deals[0].status;
  assert.equal(with_({}), "quiet");
  assert.equal(with_({ next: { date: "2017-08-01", what: "Their answer" } }), "talking");
  assert.equal(with_({ offerId: "offer-1" }), "talking");
  const touched = applyDealOps(TALKS, lines("[DEAL] term | with: Halden Freight | point: Length | his: two years"), { date: "2017-02-01" }).deals;
  assert.equal(settleDeals(touched, "2017-06-01", "2017-07-01").deals.deals[0].status, "talking");
  const wrote = applyDealOps(TALKS, lines("[DEAL] update | with: Halden Freight | did: They asked again"), { date: "2017-03-01", skip: true }).deals;
  assert.equal(settleDeals(wrote, "2017-06-01", "2017-07-01").deals.deals[0].status, "talking");
  // One with no day of its own is counted from now.
  const bare = settleDeals({ deals: [{ id: "c", with: "Nobody" }] }, "2017-06-01", "2017-07-01").deals;
  assert.equal(bare.deals[0].status, "talking");
  assert.equal(settleDeals(bare, "2018-06-30", "2018-07-01").deals.deals[0].status, "quiet");
});
test("a word from him takes it up where it was left, a skip doesn't, and something else with them is another deal", () => {
  const quiet = settleDeals(TALKS, "2017-06-01", "2017-07-01").deals;
  const again = applyDealOps(quiet, lines("[DEAL] update | with: Halden Freight | turn: them"), { date: "2017-09-01" });
  assert.deepEqual([again.deals.deals.length, again.deals.deals[0].status, again.deals.deals[0].terms[0].his], [2, "talking", "£9,000"]);
  assert.equal(settleDeals(again.deals, "2018-08-01", "2018-08-31").deals.deals[0].status, "talking");
  assert.equal(pickUp(quiet, "a", { date: "2017-09-01" }).deals[0].status, "talking");
  assert.equal(pickUp(quiet, "b").deals[1].status, "accepted");
  assert.equal(applyDealOps(quiet, lines("[DEAL] update | with: Halden Freight | turn: them"), { date: "2017-09-01", skip: true }).deals.deals[0].status, "quiet");
  const other = applyDealOps(quiet, lines("[DEAL] add | with: Halden Freight | about: A warehouse"), { date: "2017-09-01" }).deals.deals;
  assert.deepEqual(other.map((deal) => deal.status), ["quiet", "accepted", "talking"]);
  // Signed in the same message it is taken up in.
  assert.equal(applyDealOps(quiet, lines("[DEAL] update | with: Halden Freight | status: accepted | terms: his"), { date: "2017-09-01" }).deals.deals[0].status, "accepted");
});
test("a skip of his with nothing signed still lets old talks go quiet", () => {
  const { world } = withDealsPaid({ deals: { deals: [TALKS.deals[0]] } }, "Him", "2017-06-01", "2017-07-01");
  assert.equal(world.deals.deals[0].status, "quiet");
});

test("the money said on the deal's own line is the deal's, and one signed on that line pays it", () => {
  const made = applyDealOps({}, lines("[DEAL] add | with: Northgate Media | about: a film | once: £1.2 million | status: accepted"), { date: "2016-01-04" }).deals.deals[0];
  assert.deepEqual([made.status, made.pay.once], ["accepted", 1200000]);
  const asked = applyDealOps({}, lines("[DEAL] add | with: Northgate Media | from: him | amount: £5,000 a month"), { date: "2016-01-04" }).deals.deals[0];
  assert.deepEqual([asked.status, asked.offers.his.amount, asked.offers.theirs], ["talking", 5000, undefined]);
  const bare = applyDealOps({}, lines("[DEAL] add | with: Northgate Media | about: a film"), { date: "2016-01-04" }).deals.deals[0];
  assert.deepEqual(bare.offers, {});
});

test("money put on talks that went quiet, or on a signed deal, by a skip is not told as an offer", () => {
  for (const status of ["quiet", "accepted"]) {
    const kept = applyDealOps({ deals: [{ id: "d", with: "Beta Ltd", about: "a licence", status, offers: { theirs: { once: 500 } }, history: [] }] }, readDealLines("[DEAL] offer | with: Beta Ltd | once: £900"), { date: "2016-05-01", skip: true }).deals.deals[0];
    assert.deepEqual([kept.offers.theirs.once, kept.history], [500, []], status);
  }
});
