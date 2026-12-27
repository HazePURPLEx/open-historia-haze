// An investor's offer decided once for both screens, its money and its ownership together (businessOffers.js).
// The business plan, Agent 4. Invented test data only.
import test from "node:test";
import assert from "node:assert/strict";
import { linkDealToOffer, linkedDeals, offerPreview, ownershipOf, resolveBusinessOffer } from "./businessOffers.js";
import { applyDealOps, normalizeDeals, readDealLines, walkAway } from "./deals.js";
import { normalizeInvestors, offersComing } from "./investors.js";
import { fortuneOf, normalizeCharacter } from "./character.js";

const P = "Test Player";
const firm = (extra = {}) => ({ id: "biz-a", name: "Testco Ltd", kind: "software", stake: 90, value: 500000, account: true, bank: 1000, status: "running", books: [], ...extra });
const offer = (extra = {}) => ({ id: "offer-t1", kind: "slice", who: "Example Capital", what: "Testco Ltd", percent: 10, money: 50000, status: "offered", date: "2016-01-10", until: "2016-02-09", ...extra });
const world = ({ offerExtra = {}, firmExtra = {}, deals = [] } = {}) => ({
  countryStats: { [P]: { customStats: { fortune: 500 } } },
  character: { businesses: [firm(firmExtra)], settings: { fortuneStat: "fortune" } },
  deals: { deals, offers: [offer(offerExtra)], gifts: [{ company: "Testco Ltd", who: "Pat Example", percent: 10, date: "2016-01-01" }] },
});
const copy = { id: "deal-copy", with: "Example Capital", about: "£50,000 for 10% of Testco Ltd", status: "talking", turn: "him", terms: [], offers: {}, history: [], offerId: "offer-t1" };
const other = { id: "deal-other", with: "Example Capital", about: "a licence for Testapp", status: "talking", turn: "him", terms: [], offers: {}, history: [] };
const stakeOf = (w) => normalizeCharacter(w.character).businesses[0].stake;
const bankOf = (w) => normalizeCharacter(w.character).businesses[0].bank;
const holders = (w) => Object.fromEntries(ownershipOf(w, "Testco Ltd").holders.map((one) => [one.who, one.percent]));
const at = { date: "2016-01-12", player: P };

test("issuing 10% new equity: 90/10 becomes 81/9 and the new 10, the money into the company, once", () => {
  const before = world({ offerExtra: { basis: "company" } });
  const preview = offerPreview(before, "offer-t1", { into: "company" });
  assert.deepEqual({ op: preview.operation, him: preview.him.after, investor: preview.investor.percent, pat: preview.holders[0].after }, { op: "issue", him: 81, investor: 10, pat: 9 });
  const done = resolveBusinessOffer(before, { offerId: "offer-t1", decision: "accept", into: "company", ...at });
  assert.equal(done.status, "accepted");
  assert.equal(stakeOf(done.world), preview.him.after, "the preview is what happened");
  assert.deepEqual(holders(done.world), { "Pat Example": 9, "Example Capital": 10 });
  assert.equal(bankOf(done.world), 51000);
  assert.equal(fortuneOf(done.world, P), 500, "none of it to him");
  const again = resolveBusinessOffer(done.world, { offerId: "offer-t1", decision: "accept", into: "company", ...at });
  assert.deepEqual([again.status, bankOf(again.world)], ["alreadyResolved", 51000], "a retry pays nothing");
});

test("selling out of his own stake: 10% of his 90 is 9 points (81); 10 points of the company leaves 80", () => {
  const ofStake = resolveBusinessOffer(world(), { offerId: "offer-t1", decision: "accept", into: "him", ...at });
  assert.deepEqual([ofStake.status, stakeOf(ofStake.world), holders(ofStake.world)["Pat Example"], holders(ofStake.world)["Example Capital"]], ["accepted", 81, 10, 9]);
  assert.equal(fortuneOf(ofStake.world, P), 50500);
  assert.equal(bankOf(ofStake.world), 1000, "the company is not paid for his shares");
  const points = resolveBusinessOffer(world({ offerExtra: { basis: "company" } }), { offerId: "offer-t1", decision: "accept", into: "him", ...at });
  assert.deepEqual([stakeOf(points.world), holders(points.world)["Example Capital"]], [80, 10]);
});

test("refused on either screen, the offer and its copy close together; another deal with them stays open", () => {
  const refused = resolveBusinessOffer(world({ deals: [copy, other] }), { offerId: "offer-t1", decision: "refuse", ...at });
  assert.equal(refused.status, "refused");
  const deals = normalizeDeals(refused.world.deals);
  assert.equal(normalizeInvestors(refused.world.deals).offers[0].status, "refused");
  assert.deepEqual(deals.deals.map((deal) => [deal.id, deal.status]), [["deal-copy", "declined"], ["deal-other", "talking"]]);
  // From the Deals tab: walking away from the copy refuses the offer.
  const walked = walkAway(normalizeDeals(world({ deals: [copy, other] }).deals), "deal-copy", { date: "2016-01-12" });
  assert.equal(walked.offers.find((one) => one.id === "offer-t1").status, "refused");
  assert.equal(walked.deals.find((one) => one.id === "deal-other").status, "talking");
});

test("an offer kept before this, taken into the company, does what it always did: out of his part alone (81/10/9)", () => {
  const done = resolveBusinessOffer(world(), { offerId: "offer-t1", decision: "accept", into: "company", ...at });
  assert.equal(offerPreview(world(), "offer-t1", { into: "company" }).dilutes, false);
  assert.deepEqual([done.status, stakeOf(done.world), holders(done.world)], ["accepted", 81, { "Pat Example": 10, "Example Capital": 9 }]);
  assert.equal(bankOf(done.world), 51000);
});

test("taken, the copy is signed with no money of its own: it was paid once, on the offer", () => {
  const done = resolveBusinessOffer(world({ deals: [copy] }), { offerId: "offer-t1", decision: "accept", into: "company", ...at });
  const deal = normalizeDeals(done.world.deals).deals[0];
  assert.deepEqual([deal.status, deal.pay, deal.signed], ["accepted", undefined, "2016-01-12"]);
});

test("what changes nothing: no such offer, a missing choice of where the money goes, no company account, expiry, a refused one", () => {
  const w = world();
  const tries = [
    [{ offerId: "offer-none", decision: "accept", into: "him" }, "blocked", "noSuchOffer"],
    [{ offerId: "offer-t1", decision: "accept" }, "needsTerms", "into"],
    [{ offerId: "offer-t1", decision: "maybe", into: "him" }, "blocked", "decision"],
    [{ offerId: "offer-t1", decision: "accept", into: "him", date: "2016-03-01" }, "blocked", "expired"],
  ];
  for (const [ask, status, reason] of tries) {
    const out = resolveBusinessOffer(w, { ...at, ...ask });
    assert.deepEqual([out.status, out.reason], [status, reason]);
    assert.equal(out.world, w, "the world as it was");
  }
  const noAccount = resolveBusinessOffer(world({ firmExtra: { account: false, bank: 0 } }), { offerId: "offer-t1", decision: "accept", into: "company", ...at });
  assert.deepEqual([noAccount.status, noAccount.reason], ["needsTerms", "noAccount"]);
  const gone = resolveBusinessOffer(world({ offerExtra: { status: "refused" } }), { offerId: "offer-t1", decision: "accept", into: "him", ...at });
  assert.equal(gone.status, "alreadyResolved");
});

test("an offer for a company that has closed changes nothing", () => {
  const out = resolveBusinessOffer(world({ firmExtra: { status: "closed" } }), { offerId: "offer-t1", decision: "accept", into: "company", ...at });
  assert.deepEqual([out.status, out.reason], ["blocked", "noCompany"]);
});

test("a chat line alone cannot take the copy of an offer; a line links a deal only by the offer's exact id", () => {
  const record = normalizeDeals({ deals: [{ ...copy, offerId: undefined }], offers: [offer()] });
  const linked = applyDealOps(record, readDealLines("[DEAL] update | with: Example Capital | offer: offer-t1"), { date: "2016-01-11" }).deals;
  assert.equal(linked.deals[0].offerId, "offer-t1");
  const byName = applyDealOps(record, readDealLines("[DEAL] update | with: Example Capital | offer: offer-somebody-else"), { date: "2016-01-11" }).deals;
  assert.equal(byName.deals[0].offerId, undefined);
  const signed = applyDealOps(linked, readDealLines("[DEAL] update | with: Example Capital | status: accepted | terms: theirs"), { date: "2016-01-12" });
  assert.equal(signed.deals.deals[0].status, "talking");
  assert.match(signed.warnings.join(" "), /decided on the investor's offer/);
  assert.equal(signed.deals.offers[0].status, "offered");
});

test("linking by id, from a screen: only an open offer and a deal still being talked about", () => {
  const w = world({ deals: [{ ...copy, offerId: undefined }] });
  const linked = linkDealToOffer(w, "deal-copy", "offer-t1");
  assert.deepEqual(linkedDeals(linked, "offer-t1").map((deal) => deal.id), ["deal-copy"]);
  assert.equal(linkDealToOffer(w, "deal-copy", "offer-nope"), w);
});

test("new offers are priced, and kept, as points of the whole company", () => {
  const w = { character: { businesses: [firm({ value: 2000000 })] }, deals: { seeking: ["Testco Ltd"] } };
  const coming = offersComing(w, "2016-01-01", "2016-12-31");
  const slice = coming.find((one) => one.kind === "slice");
  assert.ok(slice, "an offer comes in a year of looking");
  assert.equal(slice.basis, "company");
  assert.equal(normalizeInvestors({ offers: [{ ...slice }] }).offers[0].basis, "company");
});

import { fileDealReply } from "./deals.js";
import { settleInvestors } from "./investors.js";

test("skip and chat echoes never create a payable copy or hijack another contract", () => {
  const w = world({deals:[other]});
  const text = "[DEAL] add | with: Example Capital | about: new proposal\n[DEAL] offer | with: Example Capital | amount: 50000 | every: once";
  for (const record of [fileDealReply(w, text, at).world.deals, applyDealOps({deals:[other], offers:w.deals.offers},readDealLines(text),{skip:true}).deals]) {
    const copy = normalizeDeals(record).deals.find((deal) => deal.offerId === "offer-t1");
    assert.ok(copy, "the echo is the offer's own card");
    assert.deepEqual([copy.offers, copy.pay], [{}, undefined], "with no money of its own");
    assert.equal(normalizeDeals(record).deals.find((deal) => deal.id === "deal-other").offerId, undefined, "the other contract untouched");
  }
  const unrelated = fileDealReply(w, "[DEAL] update | with: Example Capital | about: a licence for Testapp | notes: revised", at);
  assert.equal(unrelated.world.deals.deals[0].notes,"revised");
  assert.equal(unrelated.world.deals.offers[0].status,"offered");
});

test("a company with an open offer can still come back with something else, and after it closes too", () => {
  const w = world();
  const licence = "[DEAL] add | with: Example Capital | about: a licence for Testapp in schools\n[DEAL] offer | with: Example Capital | from: them | amount: 2000 | every: month";
  for (const record of [fileDealReply(w, licence, at).world.deals, applyDealOps(w.deals, readDealLines(licence), { skip: true, date: "2016-01-12" }).deals]) {
    const deal = normalizeDeals(record).deals.find((one) => one.about === "a licence for Testapp in schools");
    assert.ok(deal, "the new deal is kept");
    assert.deepEqual([deal.offerId, deal.offers.theirs.amount, deal.offers.theirs.every], [undefined, 2000, "month"]);
    assert.equal(normalizeInvestors(record).offers[0].status, "offered", "their investment offer still stands on its own");
  }
  const refused = resolveBusinessOffer(w, { offerId: "offer-t1", decision: "refuse", ...at }).world;
  const again = fileDealReply(refused, "[DEAL] add | with: Example Capital | about: another try\n[DEAL] offer | with: Example Capital | from: them | amount: 50000 | every: once", at).world;
  const back = normalizeDeals(again.deals).deals.find((one) => one.about === "another try");
  assert.deepEqual([back.offerId, back.offers.theirs.once], [undefined, 50000], "once refused, the same money is an ordinary new deal");
});

test("ambiguous, expired and missing-recipient replies cannot announce or post a sale", () => {
  const w = world({deals:[copy]});
  const say = (state, extra = "") => fileDealReply(state, "[INVESTOR] accept | who: Example Capital" + extra, at);
  assert.equal(say(w).world,w);
  const both = {...w, deals:{...w.deals, offers:[offer(),offer({id:"o2"})]}};
  assert.equal(say(both, " | into: company").world, both);
  const accepted = say(both, " | into: company | offer: o2").world;
  assert.equal(bankOf(accepted),51000);
  assert.equal(say(accepted," | into: company | offer: o2").world,accepted);
  const expired = settleInvestors(w,"2016-02-08","2016-02-10").world;
  assert.equal(expired.deals.deals[0].status,"off");
  assert.equal(expired.deals.offers[0].status,"gone");
});
