// "is there a system atm to be in a relationship without it being public" - "yes" (HazePURPLEx, 2026-12-16): a secret
// girlfriend, kept from whom and how, her suspicion, and the day it came out.
import test from "node:test";
import assert from "node:assert/strict";
import { advisorHouseholdBlock, applyOps, normalizeHousehold, readHouseholdLines, secretGirlfriendText, SECRET_GIRLFRIEND_RULE, skipHouseholdBlock } from "./household.js";

const file = (h, text, date = "2016-03-01") => applyOps(normalizeHousehold(h), readHouseholdLines(text), { date }).household;

test("a girlfriend made secret: kept from, kept quiet, suspicion; then found out; then open", () => {
  let h = file({}, "[HOUSEHOLD] girlfriend add | name: Sophie Hale | age: 24 | secret: yes | kept from: Emma and the press | kept quiet: her flat only, separate arrivals");
  assert.deepEqual(h.girlfriends[0], { id: h.girlfriends[0].id, name: "Sophie Hale", age: "24", job: "", looks: "", since: "2016-03-01", notes: "", secret: true, deceiving: "Emma and the press", cover: "her flat only, separate arrivals" });
  h = file(h, "[HOUSEHOLD] girlfriend update | name: Sophie Hale | suspicion: 40");
  assert.equal(h.girlfriends[0].suspicion, 40);
  h = file(h, "[HOUSEHOLD] girlfriend update | name: Sophie Hale | found out: 2016-03-20 | found by: Emma, who saw a message");
  assert.deepEqual([h.girlfriends[0].secret, h.girlfriends[0].foundOut, h.girlfriends[0].foundBy], [true, "2016-03-20", "Emma, who saw a message"]);
  assert.equal(secretGirlfriendText(h.girlfriends[0]), "SECRET, kept from Emma and the press; kept quiet by her flat only, separate arrivals; suspicion 40/100; found out by Emma, who saw a message on 2016-03-20");
  h = file(h, "[HOUSEHOLD] girlfriend update | name: Sophie Hale | secret: no");
  assert.ok(!h.girlfriends[0].secret && !("deceiving" in h.girlfriends[0]));
  assert.equal(secretGirlfriendText(h.girlfriends[0]), "found out by Emma, who saw a message on 2016-03-20");
});

test("the skip and the Advisor are told it is secret, and never to make it public; an open one is told plainly", () => {
  const secret = file({}, "[HOUSEHOLD] girlfriend add | name: Sophie Hale | secret: yes");
  const skip = skipHouseholdBlock(secret, { leader: "Zandar", date: "2016-03-01" });
  assert.match(skip, /Girlfriends \(1\): Sophie Hale, since 2016-03-01, SECRET, kept from everyone\./);
  assert.ok(skip.indexOf(SECRET_GIRLFRIEND_RULE) > 0 && skip.indexOf(SECRET_GIRLFRIEND_RULE) < skip.indexOf("Girlfriends"), "its rule first, never trimmed away");
  assert.match(SECRET_GIRLFRIEND_RULE, /no event about the two of them is marked public/);
  assert.match(advisorHouseholdBlock(secret, { date: "2016-03-01" }), /Girlfriends: Sophie Hale \(SECRET, kept from everyone\)/);
  const open = file({}, "[HOUSEHOLD] girlfriend add | name: Ana");
  assert.ok(!skipHouseholdBlock(open, { date: "2016-03-01" }).includes(SECRET_GIRLFRIEND_RULE));
});
