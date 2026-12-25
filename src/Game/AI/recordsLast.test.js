import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { linesIn, needsRecordCheck, recordsAsk, storySoFar, withRecordsShown, withoutRecordsHead } from "./recordsLast.js";
import { fileVentureReply } from "../../runtime/ventures.js";
import { fileCircleReply } from "../../runtime/circle.js";
import { fileCharacterReply, normalizeCharacter } from "../../runtime/character.js";
import { fileScheduleReply } from "../../runtime/schedule.js";

const STORY = "I build it all night. Dick: finally.";
const APP = "[VENTURE] add | name: Pump | kind: app | stage: building | about: A fitness app | tiers: Free 0, Premium 5";

test("the heading and a NONE come off, the lines stay to be filed, however the model sets them off", () => {
  for (const head of ["[RECORDS]", "**[RECORDS]**", "[RECORDS]:", "### [RECORDS]"]) {
    const { text, said } = withoutRecordsHead(`${STORY}\n\n${head}\n${APP}`);
    assert.ok(said, head);
    assert.equal(text, `${STORY}\n\n${APP}`, head);
  }
  for (const none of ["[RECORDS]\nNONE", "[RECORDS] NONE", "[RECORDS]\n\n**NONE.**", "[RECORDS]"]) assert.deepEqual(withoutRecordsHead(`${STORY}\n\n${none}`), { text: STORY, said: true }, none);
  assert.deepEqual(withoutRecordsHead(STORY), { text: STORY, said: false });
  assert.equal(withoutRecordsHead("None of them looked up.\n\n[RECORDS]\nNONE").text, "None of them looked up.");
  // Twice over, the same each time (a global pattern keeps its place between calls).
  for (let at = 0; at < 3; at += 1) assert.ok(withoutRecordsHead(`${STORY}\n[RECORDS]\nNONE`).said);
});

test("a past reply is shown with the lines it wrote", () => {
  assert.equal(withRecordsShown(STORY, `${STORY}\n${APP}`), `${STORY}\n\n[RECORDS]\n${APP}`);
  assert.match(withRecordsShown(STORY, STORY), /\[RECORDS\]\nNONE$/);
  assert.match(withRecordsShown(STORY), /taken out here\)$/);
});

test("the check reads a reply that left its records out, or wrote a power's line alone while something changed", () => {
  const changed = (said) => /bought/.test(said);
  const power = "[CHARACTER] power use | name: Absolute Mind";
  assert.equal(needsRecordCheck({ written: STORY, said: false, changed }), true);
  assert.equal(needsRecordCheck({ written: STORY, said: true, changed }), false);
  assert.equal(needsRecordCheck({ written: STORY, question: "I bought a car", said: true, changed }), true);
  assert.equal(needsRecordCheck({ written: `${STORY}\n${power}`, question: "I bought a car", said: true, changed }), true);
  assert.equal(needsRecordCheck({ written: `${STORY}\n${power}\n${APP}`, question: "I bought a car", said: true, changed }), false);
});

test("every form it is shown is one the game files", () => {
  assert.match(recordsAsk({ yours: true }), /\[YOU\] <which of the ten>/); assert.doesNotMatch(recordsAsk({ yours: true }), /\[STATS\]/);
  const ask = recordsAsk();
  const line = (start) => linesIn(ask).find((entry) => entry.startsWith(start)).replace(/\s{2,}\(.*$/, "");
  const world = { character: normalizeCharacter({ possessions: [{ name: "Ring box" }] }), circle: { people: [] }, schedule: {}, ventures: {} };
  const launched = fileVentureReply(world, `${line("[VENTURE] add")}\n${line("[VENTURE] update")}\n${line("[VENTURE] release")}`, { date: "2016-01-01" });
  const [pump] = launched.world.ventures.ventures;
  assert.deepEqual([pump.name, pump.tiers.length, pump.launch, pump.releases.map((rel) => rel.what)], ["Pump", 2, "2016-02-01", ["Offline mode"]]);
  const daisy = line("[CIRCLE] add").replace("<full name>", "Daisy Holt").replace("<job>", "Barista").replace("<number>", "22").replace("met, talking, dating or girlfriend", "met");
  assert.equal(fileCircleReply(world, daisy, { date: "2016-01-01" }).world.circle.people[0].name, "Daisy Holt");
  for (const start of ["[CHARACTER] item add", "[CHARACTER] business add", "[CHARACTER] job add", "[CHARACTER] identity add"]) {
    assert.ok(fileCharacterReply(world, line(start).replace("<it>", "Thing").replace("<employer>", "Grind").replace("<what he paid>", "20").replace("<a year>", "20000"), { date: "2016-01-01" }).changed, start);
  }
  for (const start of ["[SCHEDULE] plan add", "[SCHEDULE] routine add"]) {
    assert.ok(fileScheduleReply(world, line(start).replace("<YYYY-MM-DD>", "2016-01-05").replace("<it>", "Gym").replace("every: <…>", "every: Monday"), { date: "2016-01-01" }).changed, start);
  }
});

test("it is in the Advisor's request alone, never in the saved conversation, and only in a life sim's own chat", () => {
  const main = fs.readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  assert.match(main, /askRecords: Boolean\(lifeView && filingLast && !recipient\)/);
  assert.match(main, /const sent = askRecords \? withAskLast\(history, settled, yourBars\) : history;/);
  assert.match(main, /state\.history = history;/);
});

test("while it comes in, the records are not shown", () => {
  assert.equal(storySoFar(`${STORY}\n\n[RECORDS]\n${APP}`), STORY);
  assert.equal(storySoFar(STORY), STORY);
  assert.equal(storySoFar(`[RECORDS]\nNONE\n\n${STORY}`), `[RECORDS]\nNONE\n\n${STORY}`);
});
