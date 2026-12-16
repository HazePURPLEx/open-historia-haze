// Nobody he has never met texts him as someone he knows (phoneTexts.js strangerToHim, notMetOnRecord).
import test from "node:test";
import assert from "node:assert/strict";
import { normalizePhone, notMetOnRecord, pastWithHimLine, phoneTextsPromptBlock, strangerToHim, withSkipTexts, withText } from "./phoneTexts.js";

const world = (extra = {}) => ({ circle: { people: [
  { name: "Harriet Penrose", group: "people", where: "Seen on the Thames", deeds: [{ date: "2016-02-03", text: "was asked to coach" }], lastSeen: "2016-02-06" },
  { name: "Clemency Ashworth", group: "people", met: "Fennick's" },
  { name: "Callum", group: "friend" },
] }, ...extra });
const HARRIET = "Harriet Penrose";

test("a stranger is one his records show no meeting with", () => {
  assert.equal(strangerToHim(world(), HARRIET), true);
  for (const name of ["Clemency Ashworth", "Callum", "His new boss"]) assert.equal(strangerToHim(world(), name), false);
  assert.equal(strangerToHim(world({ household: { contacts: [{ name: HARRIET }] } }), HARRIET), false);
  // Once he has texted her she may answer, and is still told they never met.
  const phone = withText(undefined, { author: HARRIET }, { from: "player", text: "Who are you?", date: "2016-02-06", round: 9 });
  assert.equal(strangerToHim(world({ phone }), HARRIET), false);
  assert.equal(notMetOnRecord(world({ phone }), HARRIET), true);
  assert.match(pastWithHimLine(world({ phone }), HARRIET), /YOU HAVE NOT MET HIM/);
  assert.doesNotMatch(pastWithHimLine(world(), "Clemency Ashworth"), /YOU HAVE NOT MET HIM/);
});

test("a skip's text from a stranger is sent only where it says how they came by his number", () => {
  const block = phoneTextsPromptBlock(world(), { round: 9, skip: true });
  assert.match(block, /NEVER MET HIM: Harriet Penrose\./);
  assert.doesNotMatch(block.split("His people:")[1], /Harriet/);
  const texts = (lines) => normalizePhone(withSkipTexts(world(), lines, { date: "2016-02-06", round: 9 }).world.phone).threads.map((thread) => thread.author);
  assert.deepEqual(texts([`text | from: ${HARRIET} | says: Friday instead?`, "text | from: Callum | says: Pub?"]), ["Callum"]);
  assert.deepEqual(texts([`text | from: ${HARRIET} | how: from the club secretary | says: We have not met.`]), [HARRIET]);
});
