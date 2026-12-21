/*! Open Historia — his press, showing off builds, deals that bring users, apps built on each other: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/press.test.js
import test from "node:test";
import { addGameDays } from "./gameDates.js";
import assert from "node:assert/strict";
import { advisorPressBlock, answerPress, applyPressOps, normalizePress, playedOut, pitchPress, pressComing, pressOdds, readPressLines, settlePress, showBuild, skipPressBlock } from "./press.js";
import { acceptDeal, applyDealOps, dealsWorth, fileDealReply, normalizeDeals, readDealLines, skipDealsBlock, withDealsPaid } from "./deals.js";
import { settleBuiltOn, withJoined } from "./ventureReach.js";
import { applyVentureOps, normalizeVentures, readVentureLines, withVenture } from "./ventures.js";
import { normalizeCharacter, withCompanyWorths } from "./character.js";
import { personStatValue } from "./person.js";

const D = "2016-01-10";
const app = (values = {}) => ({ id: "v1", name: "Z-Call", kind: "app", stage: "launched", audience: 1000, quality: 90, owner: "Z Corpo", started: "2016-01-01", ...values });
const world = ({ fame = 0, ventures = [app()], builds = [{ id: "b1", name: "Regent", size: "robot", mark: 1, status: "ready" }], deals = {} } = {}) => ({
  person: { stats: [{ key: "publicProfile", label: "Public profile", kind: "index", minimum: 0, maximum: 100, value: fame }], values: { publicProfile: fame } },
  character: normalizeCharacter({ businesses: [{ name: "Z Corpo", status: "running", account: true, bank: 0 }], builds }), ventures: normalizeVentures({ ventures }), deals,
});
const users = (w, name = "Z-Call") => w.ventures.ventures.find((venture) => venture.name === name).audience;

test("who says yes goes by how known he is and how big they are", () => {
  const about = { build: "Regent", venture: "Z-Call" };
  const odds = (fame) => ["local", "online", "national", "global"].map((size) => pressOdds(world({ fame }), size, about));
  assert.equal(odds(0)[0], 1, "a local paper takes a boy with a robot");
  assert.ok(odds(0)[2] < 0.15 && odds(0)[3] === 0, "nobody has heard of him");
  assert.ok(odds(30)[2] > 0.8 && odds(30)[3] < 0.4 && odds(70)[3] === 1, String(odds(30)));
});

test("a pitch is answered on its day, and what runs is what the story was told", () => {
  let seen = { yes: 0, no: 0, bad: 0 };
  for (let n = 0; n < 60; n += 1) {
    const w = pitchPress(world({ ventures: [app({ audience: 40 })] }), { outlet: `Wires ${n}`, size: "online", about: "Z-Call" }, { date: D });
    // The outcome is seeded by the pitch ID. Cover every verdict reproducibly.
    w.deals.press[0].id = `fixture-${n}`;
    assert.equal(settlePress(w, "2016-01-11").notes.length, 0, "not before they have had time to answer");
    const [coming] = pressComing(w, "2016-01-20");
    const after = settlePress({ ...w, ventures: w.ventures }, "2016-01-20", { before: w }).world;
    const [entry] = after.deals.press;
    if (!coming.yes) { seen.no += 1; assert.equal(entry.status, "refused"); assert.equal(users(after), 40); continue; }
    seen.yes += 1;
    if (coming.verdict === "bad") { seen.bad += 1; assert.ok(users(after) <= 40, "a bad one brings nobody"); } else assert.ok(users(after) > 40);
    assert.deepEqual([entry.status, entry.verdict, entry.users], ["out", coming.verdict, users(after) - 40]);
    assert.match(skipPressBlock(w, { player: "Zandar", to: "2016-01-20" }), /they said yes; it runs/);
  }
  assert.ok(seen.yes > 15 && seen.no > 5 && seen.bad >= 1, JSON.stringify(seen));
});

test("the BBC does far more than the Hackney Gazette", () => {
  const of = (size, fame) => { let sum = 0; for (let n = 0; n < 80; n += 1) { const w = { ...world({ fame }), deals: { press: [{ id: `p${n}`, kind: "interview", outlet: "X", size, venture: "Z-Call", status: "waiting", sure: true, made: D, date: D }] } }; sum += users(settlePress(w, D).world) - 1000; } return sum / 80; };
  assert.ok(users(settlePress({ ...world(), deals: { press: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n"].map((id) => ({ id, kind: "interview", outlet: id, size: "global", venture: "Z-Call", status: "waiting", sure: true, date: D })) } }, D).world) < 60000, "a flood of them is worth less each");
  assert.ok(of("local", 50) < 40 && of("national", 50) > 30 * of("local", 50), `${of("local", 50)} ${of("national", 50)}`);
});

test("what he built, shown: fame, and people for the app he mentions; the same Mark again is old news", () => {
  const shown = (mark, earlier = 0) => {
    let fame = 0;
    for (let n = 0; n < 60; n += 1) {
      const past = Array.from({ length: earlier }, (_, at) => ({ id: `old${at}`, kind: "show", build: "Regent", mark: 1, size: "stage", status: "out", verdict: "good", date: "2016-01-05" }));
      const w = { ...world({ builds: [{ id: "b1", name: "Regent", size: "robot", mark, status: "ready" }] }), deals: { press: [...past, { id: `s${n}`, kind: "show", build: "Regent", mark, size: "stage", venture: "Z-Call", status: "waiting", date: D }] } };
      fame += personStatValue(settlePress(w, D).world, "Public profile");
    }
    return fame / 60;
  };
  assert.ok(shown(1) > 2.5);
  assert.ok(shown(1, 2) < shown(1) / 1.8, "twice before");
  assert.equal(shown(2, 2) > shown(1, 2), true, "a new Mark is news again");
  const ladder = { ...world({ fame: 60 }), deals: { press: [{ id: "a", kind: "interview", outlet: "Gazette", size: "local", build: "Regent", mark: 1, venture: "Z-Call", status: "waiting", sure: true, date: "2016-01-09" }, { id: "b", kind: "interview", outlet: "BBC", size: "national", build: "Regent", mark: 1, venture: "Z-Call", status: "waiting", sure: true, date: D }] } };
  const alone = { ...ladder, deals: { press: [ladder.deals.press[1]] } };
  assert.equal(pressComing(ladder, D)[1].users, pressComing(alone, D)[0].users, "the BBC after the Gazette is no repeat");
  assert.equal(showBuild(world({ builds: [{ name: "Regent", size: "robot", status: "building" }] }), { build: "Regent", place: "street" }, { date: D }).deals.press, undefined, "nothing to show while it is on the bench");
});

test("only he pitches, shows or accepts: a skip may only ask him, and no bigger than he is known", () => {
  const w = world({ fame: 10 });
  const skip = (text) => applyPressOps(w, readPressLines(text, { tagged: false }), { date: D, skip: true });
  assert.equal(skip("press pitch | outlet: BBC | size: global\npress show | build: Regent | place: stage").changed, false);
  const asked = skip("press ask | outlet: Wired | size: global | about: Regent\npress ask | outlet: Sky | size: national | about: Regent").world;
  assert.equal(asked.deals.press.length, 1);
  assert.equal(asked.deals.press[0].status, "asked");
  assert.notEqual(asked.deals.press[0].size, "global");
  assert.equal(pressComing(asked, "2016-03-01").length, 0, "nothing runs before he says yes");
  const yes = answerPress(asked, asked.deals.press[0].id, true, { date: D });
  assert.equal(pressComing(yes, "2016-03-01")[0].yes, true, "they asked him");
  const checked = fileDealReply(w, "[PRESS] pitch | outlet: BBC | size: national | about: Regent", { date: D, maySign: false });
  assert.equal(checked.changed, false);
  const said = fileDealReply(w, "Done.\n[PRESS] pitch | outlet: Hackney Gazette | size: local | about: Regent | mention: Z-Call | angle: boy genius\n[PRESS] show | build: regent | place: stage | where: Shoreditch", { date: D });
  assert.equal(said.reply, "Done.");
  assert.deepEqual(said.world.deals.press.map((entry) => [entry.kind, entry.build, entry.venture, entry.size]), [["interview", "Regent", "Z-Call", "local"], ["show", "Regent", "", "stage"]]);
  assert.match(advisorPressBlock(said.world), /never write them, promise them/);
  assert.deepEqual(normalizePress(said.world.deals.press), said.world.deals.press);
  assert.deepEqual(normalizeDeals(said.world.deals).press, said.world.deals.press, "kept with his deals");
});

test("a signed deal brings people by the partner's size, pays by them, and counts in the company's worth", () => {
  const line = (shows) => readDealLines(`[DEAL] add | with: Booking.com | venture: Z-Call | shows it to: ${shows}\n[DEAL] offer | with: Booking.com | from: them | rate: 0.25 | per: trip | volume: 9`);
  const signed = (shows, values) => { const w = world({ ventures: [app(values)] }); const { deals } = applyDealOps(w.deals, line(shows), { date: "2016-01-01" }); return { ...w, deals: acceptDeal(deals, deals.deals[0].id, { date: "2016-01-01" }) }; };
  const month = (shows, values) => withDealsPaid(signed(shows, values), "Zandar", "2016-01-01", "2016-01-31").world;
  const giant = month("a worldwide giant");
  const joined = users(giant) - 1000;
  assert.ok(joined > 3500 && joined < 5000, String(joined));
  assert.ok(users(month("small")) - 1000 < 60);
  assert.equal(users(month("none")), 1000, "a deal that shows it to nobody brings nobody");
  assert.ok(users(month("global", { quality: 45 })) - 1000 < joined / 3, "a poor app wins few");
  assert.equal(users(month("global", { stage: "building" })), 1000, "nothing to join before it is out");
  assert.equal(giant.character.businesses[0].bank, Math.round(joined * 25) / 100, "a quarter for each who came");
  assert.equal(giant.deals.deals[0].brought, joined);
  const small = { ...world({ ventures: [] }), deals: { deals: [{ with: "TUI", status: "accepted", signed: "2015-01-01", into: "Z Corpo", pay: { amount: 1000, every: "month" } }] } };
  const worth = (w, date) => withCompanyWorths(w, { date, deals: (company) => dealsWorth(w, company, { date }) }).world.character.businesses[0].value;
  assert.equal(worth(small, "2016-02-01"), 60000);
  assert.ok(worth({ ...small, deals: { deals: [{ ...small.deals.deals[0], ends: "2016-08-01" }] } }, "2016-02-01") < 6100, "half a year left of it");
  // Thirty days one after another (the same day thirty times is one retried window now, paid once: deals.js settledThrough).
  const steady = Array.from({ length: 30 }, (_, at) => at).reduce((w, at) => withDealsPaid(w, "Zandar", addGameDays("2016-01-01", at), addGameDays("2016-01-01", at + 1)).world, signed("small"));
  assert.ok(users(steady) > 1025, "day by day brings what a month does");
  const retried = Array.from({ length: 30 }).reduce((w) => withDealsPaid(w, "Zandar", "2016-01-01", "2016-01-02").world, signed("small"));
  assert.equal(users(retried), users(withDealsPaid(signed("small"), "Zandar", "2016-01-01", "2016-01-02").world), "one day retried thirty times is one day");
});

test("one built on another starts close behind it, and its people come over once both are out", () => {
  const kept = applyVentureOps(normalizeVentures({ ventures: [app({ audience: 5000 })] }), readVentureLines("[VENTURE] add | name: Z-Desk | kind: app | stage: building | quality: 50 | tiers: Free 0 | built on: z-call"), { date: D }).ventures;
  const desk = kept.ventures[1];
  assert.deepEqual([desk.builtOn, desk.quality], ["Z-Call", 80]);
  assert.equal(settleBuiltOn(kept, D, "2016-02-10").notes.length, 0, "not out yet");
  let out = withVenture(kept, { ...desk, stage: "launched" });
  for (const [from, to] of [["2016-02-01", "2016-03-02"], ["2016-03-02", "2016-12-30"]]) out = settleBuiltOn(out, from, to).ventures;
  const [call, done] = out.ventures;
  assert.equal(call.audience, 5000, "they keep the first");
  assert.ok(done.audience > 1400 && done.audience <= 1600, String(done.audience));
  assert.equal(done.cameOver, done.audience);
  const renamed = withVenture(out, { ...call, name: "Z-Phone" });
  assert.equal(renamed.ventures[1].builtOn, "Z-Phone");
  assert.equal(withVenture(kept, { ...app({ id: "x" }), name: "Solo", builtOn: "Nothing of his" }).ventures.at(-1).builtOn, "");
});

test("people are added within all it can reach; a company may come to him with terms where he has none going", () => {
  assert.equal(withJoined({ ventures: [app({ market: 1010 })] }, "v1", 500).gained, 10);
  assert.match(skipDealsBlock({}, { player: "Zandar", open: true }), /may come to him with terms/);
  assert.equal(skipDealsBlock({}, { player: "Zandar" }), "");
});

test("a piece the story ran is kept once, and every skip after is told it is out and settled", async () => {
  const { applyPressOps: apply, readPressLines: read, skipPressBlock: block } = await import("./press.js");
  const lines = "press out | outlet: The Independent | date: 2016-01-26 | headline: The boy who built Z-ed gave me fifteen minutes\npress out | outlet: the independent | date: 2016-02-09 | headline: The boy who built Z-ed gave me fifteen minutes";
  const { world, notes } = apply({ deals: {} }, read(lines, { tagged: false }), { date: "2016-01-31", skip: true });
  assert.equal(world.deals.press.length, 1, "the same piece twice is kept once");
  assert.equal(world.deals.press[0].told, true);
  assert.equal(world.deals.press[0].date, "2016-01-26");
  assert.equal(notes.length, 1);
  const told = block(world, { player: "Zandar", from: "2016-02-07", to: "2016-02-14" });
  assert.match(told, /Already out, and done with: 2016-01-26 The Independent, "The boy who built Z-ed gave me fifteen minutes"/);
  assert.match(told, /no event prints, airs, reruns, pulls or withdraws any of them again/);
  assert.match(block({}, { player: "Zandar", from: "2016-02-07", to: "2016-02-14" }), /press out \| outlet:/, "even with nothing out yet, a skip may file one");
});

test("the Advisor can file a piece the chat's story ran", async () => {
  const { applyPressOps: apply, readPressLines: read } = await import("./press.js");
  const { world } = apply({}, read("[PRESS] out | outlet: The Times | date: 2016-03-01 | headline: Genius goes quiet"), { date: "2016-03-02" });
  assert.equal(world.deals.press[0].outlet, "The Times");
  assert.equal(world.deals.press[0].status, "out");
});

test("an interview he gave in the chat is told to the time skip as given, so only what came after is written", () => {
  const w = { ...world(), deals: { press: [{ id: "p1", kind: "interview", outlet: "BBC Radio 4 Today", size: "global", venture: "Z-Call", status: "waiting", sure: true, made: D, date: D }] } };
  assert.doesNotMatch(skipPressBlock(w, { player: "Zandar", to: "2016-01-20" }), /given the interview already/);
  assert.match(skipPressBlock(playedOut(w, "p1"), { player: "Zandar", to: "2016-01-20" }), /given the interview already, in the chat: what runs follows what he said and did there; tell only what came after it/);
});
