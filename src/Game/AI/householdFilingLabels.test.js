// Record lines the model labelled ("Filed: [DEAL] …"): read as the record lines they are (householdFiling.js).
// From HazePURPLEx's 6.6 save (2026-12-21): GLM 5.3 wrote "Filed: " before every record line, and none was filed.
import test from "node:test";
import assert from "node:assert/strict";
import { hasRecordLines, prepareHouseholdFiling, unlabelRecordLines } from "./householdFiling.js";
import { collectAdvisorReply } from "../../runtime/advisorActions.js";

const game = { country: "Zandar Zandarian", gameDate: "2016-03-04", round: 14 };
const world = { household: { contacts: [] }, circle: { people: [] }, deals: { deals: [{ id: "deal-1", with: "Imogen Hale", about: "CEO of Example AI Ltd", status: "talking", turn: "him", terms: [], offers: {}, history: [], started: "2016-02-29" }] } };
const asked = "Agree to final terms and appoint her CEO of Zandarian AI";
const reply = [
  "I shake it. It's done.",
  "",
  "Filed: [DEAL] update | with: Imogen Hale | status: accepted | terms: theirs",
  "Filed: [CIRCLE] update | name: Imogen Hale | role: CEO of Example AI Ltd",
  "**Saved:** [DEAL] term | with: Imogen Hale | point: Board | his: separate board seat | theirs: she accepts it",
].join("\n");

test("a label before a record tag is taken off; prose, voices and fenced examples are left as they are", () => {
  const text = ["Filed: [DEAL] update | with: X", "Dick: she is [laughing]", "Note: nothing [here]", "> Filed: [CIRCLE] update | name: Y", "```", "Filed: [DEAL] in a fence", "```"].join("\n");
  assert.equal(unlabelRecordLines(text), ["[DEAL] update | with: X", "Dick: she is [laughing]", "Note: nothing [here]", "> [CIRCLE] update | name: Y", "```", "Filed: [DEAL] in a fence", "```"].join("\n"));
  assert.equal(unlabelRecordLines(undefined), undefined);
  assert.ok(hasRecordLines(unlabelRecordLines(reply)));
});

test("the labelled contract is filed whole: signed, with the board seat it gave", async () => {
  const apply = await prepareHouseholdFiling(unlabelRecordLines(reply), { advisor: true, asked }, game);
  const out = apply(world);
  const deal = out.world.deals.deals.find((one) => one.with === "Imogen Hale");
  assert.equal(deal.status, "accepted");
  assert.equal(deal.terms.find((term) => term.point === "Board")?.theirs, "she accepts it");
  assert.doesNotMatch(out.reply, /Filed:|\[DEAL\]/);
});

test("the Advisor's steps take a labelled line as a record line, not a stray one", () => {
  const steps = [{ index: 1, text: asked }];
  const raw = collectAdvisorReply(reply, steps, hasRecordLines);
  const fixed = collectAdvisorReply(unlabelRecordLines(reply), steps, hasRecordLines);
  assert.equal(raw.lines.get(1).length, 0, "as written, the step had none");
  assert.equal(fixed.lines.get(1).length, 3);
  assert.equal(fixed.stray.length, 0);
});

test("a colon after the tag, or the bars of a table round the line, leave it the record line it is", () => {
  const line = "[CHARACTER] item add | name: Red bicycle | price: 300";
  for (const said of [line.replace("]", "]:"), line.replace("[CHARACTER]", "**[CHARACTER]:**"), `| ${line} |`]) assert.equal(unlabelRecordLines(said).replace(/\*/g, ""), line, said);
  for (const same of [line, "[NIGHT LOG]\n2023-05-04 | London", "She said: [laughing]: no", "| Item | Price |", "```\n[CHARACTER]: item add | name: X\n```"]) assert.equal(unlabelRecordLines(same), same);
});
