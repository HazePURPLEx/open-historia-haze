// The politics QA's findings, fixed (Astra 2 and 3, reviewed by Claude, 2026-12-20; docs/integration/politics/
// claude-review.md). Each with the probe that found it.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { prepareHouseholdFiling } from "../Game/AI/householdFiling.js";
import { normalizeWorldState } from "./gameState.js";
import { fortuneOf } from "./character.js";
import { proposalsOf } from "./advisorProposals.js";
import { acceptsPoliticalReview } from "./domesticPoliticsChat.js";
import { domesticAdvisorContext } from "./domesticPoliticsContext.js";

const coat = "It fits.\n[RECORDS]\n[CHARACTER] item add | name: Winter coat | category: Wardrobe | slot: coat | price: 80 | wearing: yes";
const game = { country: "P1", gameDate: "2016-01-01", round: 1 };
const fresh = () => normalizeWorldState({ countryStats: { P1: { customStats: { fortune: 3000 } } }, character: { possessions: [] } });
const after = async (asked) => (await prepareHouseholdFiling(coat, { advisor: true, asked }, game))(fresh());

test("P0: a question or someone else's words never spend: the purchase waits for his go-ahead", async () => {
  // A question by its marks; a friend's words as the Advisor marks them (BUGS.md B-41): speech in a scene is not held.
  for (const [asked, reply] of [["Could I afford an £80 coat?", coat], ["My friend said \"buy the winter coat for £80\".", `[ONLY ASKED]\n${coat}`]]) {
    const out = (await prepareHouseholdFiling(reply, { advisor: true, asked }, game))(fresh());
    assert.equal(fortuneOf(out.world, "P1"), 3000, asked);
    assert.equal((out.world.character.possessions || []).length, 0, asked);
    assert.equal(proposalsOf(out.world, "P1").at(-1)?.lines?.length, 1, `${asked}: held for "do it"`);
    assert.match(out.reply, /do it/i);
  }
});

test("P0's positive control: what he says he does is filed, once", async () => {
  for (const asked of ["I hand over £80 for the winter coat, pull it on and head out for dinner.", "I buy the winter coat for £80.", "Buy the winter coat.", "\"I'll take the winter coat,\" I tell her, and hand over £80."]) {
    const out = await after(asked);
    assert.equal(fortuneOf(out.world, "P1"), 2920, asked);
    assert.deepEqual(out.world.character.possessions.map((thing) => thing.name), ["Winter coat"], asked);
  }
});

test("P1: a mixed reply files its ordinary lines and sends only the political line for review", () => {
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(main, /const political = lines\.filter\(\(line\) => \/\^\\s\*\\\[POLITICS\\\]\/i\.test\(line\)\)/);
  assert.match(main, /const told = rest \? \(!character && filesRecords \? await fileOrdinary\(rest\) : discussionReply\(rest\)\) : "";/);
  assert.match(main, /state\.pendingPolitics = \{ \.\.\.review\.approval, text: shown \};/);
  assert.doesNotMatch(main, /Mixed tags are rejected together/);
});

test("P1: \"Go ahead\" answers a waiting political decision before any generic go-ahead", () => {
  for (const said of ["Go ahead", "Yes.", "Confirm", "Proceed", "Do it"]) assert.ok(acceptsPoliticalReview(said), said);
  const panel = readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(panel, /!opening && !awaitingPoliticalReview\(text, threadId\) && advisorIntent\(text, moment\.world\)/);
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(main, /export const awaitingPoliticalReview = \(text, threadId = CHIEF_ADVISOR_THREAD\) => Boolean\(advisorState\(threadId\)\.pendingPolitics\) && acceptsPoliticalReview\(text\);/);
});

test("P1: the Advisor is told each campaign's saved dates, and a seat's term", () => {
  const world = { groups: { Alex: { kind: "person" } }, person: { home: "United Kingdom" }, politicalActors: { byPolity: { "United Kingdom": { government: {} } } },
    domesticPolitics: { countries: [{ polity: "United Kingdom", careers: [
      { name: "Morgan Finch", officeId: "council", stage: "selection", jurisdiction: "Hackney", due: "2016-01-08", poll: "2018-05-03", limit: 100, spent: 80 },
      { name: "Sarah Lane", officeId: "council", stage: "serving", jurisdiction: "Hackney", due: "2022-05-03" },
      { name: "Old Hand", officeId: "council", stage: "expired" },
    ] }] } };
  const text = domesticAdvisorContext(world, { player: "Alex", chief: true, life: true });
  assert.match(text, /"who":"Morgan Finch","office":"council","stage":"selection","where":"Hackney","nextDeadline":"2016-01-08","poll":"2018-05-03","spendingCeiling":100,"spent":80/);
  assert.match(text, /"who":"Sarah Lane","office":"council","stage":"serving","where":"Hackney","termEnds":"2022-05-03"/);
  assert.doesNotMatch(text, /Old Hand/);
});

test("P2: a skip that passes a date leaves the record settled through it, whatever fell due", () => {
  const source = readFileSync(new URL("./domesticPolitics.js", import.meta.url), "utf8");
  assert.match(source, /if\(!changed && \(!r\.careers\.length \|\| \(date\(r\.date\) && compare\(r\.date,c\.date\)>=0\)\)\) return world;\n\s*r\.date=c\.date;/);
});

// Astra 1's retest (2026-12-20): he types the watch's line, the Advisor repeats it, and he says "do it" as told.
test("P0: a purchase he typed is filed once, however the Advisor repeats it, and is never held for \"do it\"", async () => {
  const typed = "[CHARACTER] item add | name: Watch | category: Accessories | price: 900";
  const said = `I'm buying the watch.\n${typed}`;
  for (const echo of [typed, `${typed} | wearing: yes`, typed.replace(/\s+\|\s+/g, " | ").toUpperCase().replace("[CHARACTER]", "[character]")]) {
    let world = fresh();
    world = (await (await prepareHouseholdFiling(said, { advisor: true, source: "You (typed in the chat)" }, game))(world)).world;
    assert.equal(fortuneOf(world, "P1"), 2100);
    const out = (await prepareHouseholdFiling(`A fine choice.\n[RECORDS]\n${echo}`, { advisor: true, asked: said, typed: [typed] }, game))(world);
    assert.equal(fortuneOf(out.world, "P1"), 2100, echo);
    assert.equal(out.world.character.possessions.filter((thing) => /watch/i.test(thing.name)).length, 1, echo);
    assert.equal(proposalsOf(out.world, "P1").filter((row) => row.status === "held").length, 0, `${echo}: nothing for "do it" to buy again`);
  }
  // Another purchase in the same reply is still the Advisor's to file or hold, as before.
  const out = (await prepareHouseholdFiling(`[RECORDS]\n${typed}\n[CHARACTER] item add | name: Strap | category: Accessories | price: 40`, { advisor: true, asked: said, typed: [typed] }, game))(fresh());
  assert.deepEqual(out.world.character.possessions.map((thing) => thing.name), ["Strap"]);
});

test("P0: a record tag in any case is vetted: a question never spends through \"[character]\"", async () => {
  const out = (await prepareHouseholdFiling("[RECORDS]\n[character] item add | name: Winter coat | category: Wardrobe | price: 80", { advisor: true, asked: "Could I afford an £80 coat?" }, game))(fresh());
  assert.equal(fortuneOf(out.world, "P1"), 3000);
  assert.equal(proposalsOf(out.world, "P1").at(-1)?.lines?.length, 1);
});

// Astra 1 and 3: the header said "Lives in Paris" before the move's event was read.
import { homeBeforeUnread, withHome } from "./person.js";
test("P1: a move in an unread skip is not shown until its events are read; the town he left is", () => {
  const before = { person: { home: "United Kingdom", at: "London" }, schedule: { settings: { home: "London" } } };
  const moved = withHome(before, "France", { date: "2016-01-08", place: "Paris", countries: ["United Kingdom", "France"] }).world;
  const saved = JSON.parse(JSON.stringify(moved));
  assert.deepEqual(saved.person.moves.at(-1), { date: "2016-01-08", from: "United Kingdom", fromAt: "London", to: "France", note: "" });
  const turn = { fromDate: "2016-01-01", date: "2016-01-29" };
  assert.equal(homeBeforeUnread(saved, turn, true), "London");
  assert.equal(homeBeforeUnread(saved, turn, false), null, "read: Paris shows");
  assert.equal(homeBeforeUnread(saved, { fromDate: "2016-01-08", date: "2016-02-05" }, true), null, "moved before this skip began");
  assert.equal(homeBeforeUnread(before, turn, true), null, "no move to withhold");
  // A save from before moves kept their town: the country he left.
  const old = { person: { home: "France", moves: [{ date: "2016-01-08", from: "United Kingdom", to: "France" }] } };
  assert.equal(homeBeforeUnread(old, turn, true), "United Kingdom");
  const panel = readFileSync(new URL("../Game/GameUI/character.jsx", import.meta.url), "utf8");
  assert.match(panel, /<CharacterHeader [^>]*home=\{shownHome\}/);
  assert.match(panel, /window\.addEventListener\(UNSEEN_EVENTS_CHANGED, onRead\)/);
});
