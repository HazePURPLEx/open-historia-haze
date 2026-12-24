/*! Open Historia — a review's fixes to contacts, filing and the Advisor's prompt: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/contactsReview.test.js
// main.jsx, householdFiling.js and the panels do not load under bare node: they are read as source (review, 2026-12-10).

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { householdNameFor, normalizeHousehold, withContactSpoken } from "./household.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("a woman written to by her whole name dates her own record, and is not made a second contact", () => {
  const h = normalizeHousehold({ brides: [{ name: "Mia" }], contacts: [{ name: "Mia", since: "2016-01-01" }] });
  const known = householdNameFor(h, "Mia Torres", { loose: true }) || "Mia Torres";
  assert.equal(known, "Mia");
  const after = withContactSpoken(h, known, "2016-02-01");
  assert.deepEqual(after.contacts.map((c) => [c.name, c.lastSpoke]), [["Mia", "2016-02-01"]]);
  const filing = read("../Game/AI/householdFiling.js");
  assert.match(filing, /const known = householdNameFor\(before, name, \{ loose: true \}\) \|\| name;\n\s*const after = withContactSpoken\(before, known, date\);/);
});

test("the panels open their channels with the kind they are", () => {
  assert.match(read("../Game/GameUI/government.jsx"), /kind: "institution"/);
  assert.match(read("../Game/GameUI/people/useRecords.js"), /kind: "circle"/);
  const cults = read("../Game/GameUI/cults.jsx");
  assert.match(cults, /withContact\(world, \{ name: cult\.name, player, kind: "cult" \}\)/);
  assert.doesNotMatch(cults, /a secret " : ""\}cult of his/);
});

test("record lines in a code fence are shown, never filed", () => {
  const filing = read("../Game/AI/householdFiling.js");
  assert.match(filing, /const FENCED = \/```\[\\s\\S\]\*\?```\/g;/);
  assert.match(filing, /const \{ text, blocks \} = withoutFences\(whole\);/);
  assert.match(filing, /reply: told\(restored\(shown\)\)/);
});

test("the Advisor's prompt: no private channel, the voices, the keeper's records in its own room, the filing checklist", () => {
  const main = read("../Game/AI/main.jsx");
  const advisor = main.slice(main.indexOf("async function buildAdvisorSystemPrompt"), main.indexOf("const campaignIdentity = () =>"));
  assert.match(advisor, /const chatData=Array\.isArray\(shownChats\) \? shownChats\.filter\(\(chat\) => !isPrivateChannelChat\(chat, worldData\?\.household\)\) : shownChats;/);
  assert.ok(advisor.indexOf("const chatData=") < advisor.indexOf("findPastTalks("), "filtered before the past talks are searched");
  // (An ordinary chat where his records are kept; a message carrying his orders has the order executor's own rule.)
  assert.match(advisor, /const keepsRecords = !typed && !isSharedMultiplayerSession\(\)\n\s*&& Boolean\(householdDirective \|\| characterDirective \|\| personDirective \|\| circleDirective \|\| scheduleDirective \|\| governmentDirective\);/);
  assert.match(advisor, /keepsRecords \? FILING_CHECKLIST : actionContext\?\.steps\.length \? "" : "Discussion only\./);
  assert.match(advisor, /const voicesLast = householdDirective && !typed \?/);
  assert.match(advisor, /const sceneThread = meetingMode && threadId \? threadId :/);
  const leader = main.slice(main.indexOf("export async function buildDiplomaticSystemPrompt"), main.indexOf("const advisorSessions ="));
  assert.match(leader, /const householdRecords = speaker && privateRoom \? keeperBlock\(/);
  assert.match(leader, /keepsHousehold\(worldData\) && !channelKindOf\(worldData, participantName\(speaker\)\)/);
  assert.doesNotMatch(leader, /herRecord\.includes\("\[The Bedroom"\)/);
});

test("a reply's records are filed only in the campaign it was asked in, and not while a turn runs", () => {
  const main = read("../Game/AI/main.jsx");
  assert.match(main, /const mayFileReply = \(campaign, text, who = "A reply"\) => \{/);
  assert.match(main, /isSimulationBusy\(\) \? "a turn is running"/);
  // One helper files every ordinary reply, and the political one's ordinary lines (the politics QA, 2026-12-20).
  assert.match(main, /fileHouseholdReply\(text, \{ advisor: true, journalId: _changeId \|\| "", asked: String\(userMessage \?\? ""\), typed: typedLines, guard: filingGuard \}\);[\s\S]*if \(!mayFileReply\(filingCampaign, written, "Advisor"\)\) return written;\n\s*const filed = await file\(written\);/);
  assert.match(main, /reply = await fileOrdinary\(answered\);/);
  assert.match(main, /if \(mayFileReply\(filingCampaign, parsed\.reply, speakingAs\)\) parsed\.reply = await fileHouseholdReply\(/);
  // A group chat's replies too, each under its speaker (back after the order executor took it out, 2026-12-20).
  assert.match(main, /if \(!mayFileReply\(campaign, text, source\)\) \{/);
});

test("the records line shows every entry saved for a message, and is offered wherever the Advisor carried records", () => {
  const panel = read("../Game/GameUI/recordChanges.jsx");
  assert.match(panel, /setSaid\(result\.saved \? "Saved\." :/);
  assert.match(panel, /const entriesFor = \(changes, msg\) =>/);
  assert.match(panel, /isActiveFeatureEnabled\("personalScreens"\)/);
  assert.match(panel, /any\(world\?\.science\?\.labs\) \|\| any\(world\?\.science\?\.discoveries\)/);
  assert.doesNotMatch(panel, /actorsText: JSON\.stringify/);
  assert.match(panel, /\} catch \(caught\) \{\n\s*\/\/ \(Shown, not an unhandled rejection/);
});
