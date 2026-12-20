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
  for (const asked of ["Could I afford an £80 coat?", "My friend said \"buy the winter coat for £80\"."]) {
    const out = await after(asked);
    assert.equal(fortuneOf(out.world, "P1"), 3000, asked);
    assert.equal((out.world.character.possessions || []).length, 0, asked);
    assert.equal(proposalsOf(out.world, "P1").at(-1)?.lines?.length, 1, `${asked}: held for "do it"`);
    assert.match(out.reply, /do it/i);
  }
});

test("P0's positive control: what he says he does is filed, once", async () => {
  for (const asked of ["I hand over £80 for the winter coat, pull it on and head out for dinner.", "I buy the winter coat for £80.", "Buy the winter coat."]) {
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
