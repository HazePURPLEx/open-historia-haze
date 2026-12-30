// Run the tests: node --test src/runtime/recordChanges.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  RECORD_SECTIONS, RECORD_UNDO_MOST, describeRecordChanges, normalizeRecordChanges, recordChangeFor, undoPlanFor, undoRecordChange, withRecordChange, withUnsaved,
} from "./recordChanges.js";
import { applyOps, normalizeHousehold, readHouseholdLines } from "./household.js";
import { fileCharacterReply } from "./character.js";

const filed = (world, lines) => ({ ...world, household: applyOps(normalizeHousehold(world.household), readHouseholdLines(lines), { date: "2016-01-02" }).household });
const start = () => ({
  countryStats: { NR: { customStats: { fortune: 1000000, brides: 1 } } },
  household: { brides: [{ name: "Mia" }], contacts: [{ name: "Jess", lastSpoke: "2016-01-01" }] },
  character: { possessions: [{ name: "Black cards", quantity: 10 }] },
});

// HazePURPLEx, 2026-12-09: "show what was saved", "a history of changes", each with an undo.
test("what a reply changed is told in plain words, with who changed it", () => {
  const before = start();
  let after = filed(before, "[HOUSEHOLD] night add | name: Mia | date: 2016-01-02\n[HOUSEHOLD] contact update | name: Jess | card: yes\n[HOUSEHOLD] chronicle add | date: 2016-01-02 | text: Dinner with Mia at the pier");
  after = fileCharacterReply(after, "[CHARACTER] item add | name: Rolex | category: Jewellery | price: 40k\n[CHARACTER] item give | name: Black card | to: Jess", { player: "NR", date: "2016-01-02" }).world;
  const world = withRecordChange(before, after, { id: "c1", source: "Advisor", player: "NR", date: "2016-01-02", round: 3, messageId: "m1" });
  const entry = recordChangeFor(world, { messageId: "m1" });
  assert.equal(entry.id, "c1");
  assert.equal(entry.source, "Advisor");
  assert.deepEqual(entry.notes, [
    "Jess: given your black card",
    "Nights: Mia +1",
    "Chronicle (2 Jan 2016): Dinner with Mia at the pier",
    "Possessions: + Rolex (Wardrobe)",
    "Possessions: Black cards 10 → 9",
    "Fortune: −$40k",
  ]);
  assert.deepEqual(entry.sections, ["household", "character"]);
  // Nothing changed: no entry. A contact's last-spoken date alone is not a change worth telling.
  assert.equal(withRecordChange(before, before).recordChanges, undefined);
  const spoke = { ...before, household: { ...before.household, contacts: [{ name: "Jess", lastSpoke: "2016-01-05" }] } };
  assert.deepEqual(describeRecordChanges(before, spoke).notes, []);
  assert.equal(withRecordChange(before, spoke).recordChanges, undefined);
});

test("an undo puts the records back, with the stats the change moved, and takes later changes to them with it", () => {
  const before = start();
  const c1 = fileCharacterReply(before, "[CHARACTER] item add | name: Rolex | price: 40k", { player: "NR" }).world;
  let world = withRecordChange(before, c1, { id: "c1", source: "Advisor", player: "NR" });
  const c2 = filed(world, "[HOUSEHOLD] bride add | name: Ana");
  world = withRecordChange(world, c2, { id: "c2", source: "Velvet", player: "NR" });
  const c3 = { ...world, character: { ...world.character, body: "Tall" } };
  world = withRecordChange(world, c3, { id: "c3", source: "You (Character sheet)", player: "NR" });
  // Undoing c1 takes c3 (the same sheet) back too, never c2 (the household).
  const plan = undoPlanFor(world, "c1");
  assert.deepEqual(plan.entries.map((entry) => entry.id), ["c1", "c3"]);
  const done = undoRecordChange(world, "c1");
  assert.equal(done.blocked, "");
  assert.deepEqual(done.undone, ["c1", "c3"]);
  assert.equal(done.world.character.possessions.length, 1);
  assert.equal(done.world.character.body, "");
  assert.equal(done.world.countryStats.NR.customStats.fortune, 1000000);
  assert.equal(done.world.household.brides.length, 2);
  assert.equal(recordChangeFor(done.world, { id: "c1" }).undone, true);
  assert.equal(recordChangeFor(done.world, { id: "c2" }).undone, undefined);
  assert.equal(undoRecordChange(done.world, "c1").blocked, "Already undone.");
});

test("a time skip's changes are history only, and a change before one cannot be undone on its own", () => {
  const before = start();
  let world = withRecordChange(before, filed(before, "[HOUSEHOLD] bride add | name: Ana"), { id: "c1", source: "Advisor", player: "NR" });
  world = withRecordChange(world, filed(world, "[HOUSEHOLD] night add | name: Ana | date: 2016-01-09"), { id: "s1", source: "Time skip", undoable: false, player: "NR" });
  assert.equal(recordChangeFor(world, { id: "s1" }).snapshot, undefined);
  assert.match(undoPlanFor(world, "c1").blocked, /A time skip has changed these records since: roll the turn back instead/);
  assert.equal(undoRecordChange(world, "c1").world, world);
  // Only the newest changes keep what an undo needs.
  let many = start();
  for (let i = 0; i < RECORD_UNDO_MOST + 3; i += 1) many = withRecordChange(many, filed(many, `[HOUSEHOLD] chronicle add | text: entry ${i}`), { id: `c${i}`, source: "Velvet" });
  const kept = normalizeRecordChanges(many.recordChanges).filter((entry) => entry.snapshot).length;
  assert.equal(kept, RECORD_UNDO_MOST);
  assert.match(undoPlanFor(many, "c0").blocked, /too old to undo/);
});

test("a change no undo can reach any more keeps no copy of the records, and every other one still can be undone", () => {
  const possess = (world) => ({ ...world, character: { possessions: [...world.character.possessions, { name: "Watch", quantity: 1 }] } });
  let world = withRecordChange(start(), possess(start()), { id: "own", source: "Advisor", player: "NR" });
  world = withRecordChange(world, filed(world, "[HOUSEHOLD] bride add | name: Ana"), { id: "home", source: "Advisor", player: "NR" });
  world = withRecordChange(world, filed(world, "[HOUSEHOLD] night add | name: Ana | date: 2016-01-09"), { id: "skip", source: "Time skip", undoable: false, player: "NR" });
  world = withRecordChange(world, filed(world, "[HOUSEHOLD] bride add | name: Eve"), { id: "after", source: "Advisor", player: "NR" });
  const has = (id) => Boolean(recordChangeFor(world, { id }).snapshot);
  assert.deepEqual([has("own"), has("home"), has("after")], [true, false, true]);
  // The reason told stays the skip, not that the change is old.
  assert.match(undoPlanFor(world, "home").blocked, /A time skip has changed these records since: roll the turn back instead/);
  // What the skip didn't touch, and what came after it, are taken back as before.
  assert.equal(undoRecordChange(world, "own").world.character.possessions.length, 1);
  assert.equal(undoRecordChange(world, "after").world.household.brides.some((bride) => bride.name === "Eve"), false);
  assert.equal(undoRecordChange(world, "after").world.household.brides.some((bride) => bride.name === "Ana"), true);
});

test("dropping the copies never closes an undo that was open: checked against every order of changes and skips", () => {
  const groups = { household: ["household"], character: ["character"], both: ["household", "character"] };
  const kinds = Object.keys(groups).flatMap((name) => [[name, true], [name, false]]);
  const change = (world, name, n) => ({
    ...world,
    ...(name !== "character" ? { household: { ...world.household, brides: [...world.household.brides, { name: `Bride ${n}` }] } } : {}),
    ...(name !== "household" ? { character: { possessions: [...world.character.possessions, { name: `Ring ${n}`, quantity: 1 }] } } : {}),
  });
  for (let code = 0; code < kinds.length ** 4; code += 1) {
    let world = start();
    for (let step = 0, rest = code; step < 4; step += 1, rest = Math.floor(rest / kinds.length)) {
      const [name, undoable] = kinds[rest % kinds.length];
      world = withRecordChange(world, change(world, name, step), { id: `c${step}`, source: undoable ? "Advisor" : "Time skip", undoable, player: "NR" });
    }
    for (const { id, snapshot } of normalizeRecordChanges(world.recordChanges)) {
      const plan = undoPlanFor(world, id), skipped = plan.entries.some((entry) => !entry.undoable);
      assert.equal(Boolean(plan.blocked), skipped, `${code} ${id}`);
      assert.equal(Boolean(snapshot), !skipped, `${code} ${id}`);
    }
  }
});

test("every writer enters its changes in the history, and replies show theirs", () => {
  const filing = readFileSync(new URL("../Game/AI/householdFiling.js", import.meta.url), "utf8");
  assert.match(filing, /const entry = \{\n\s*id: journalId, source: source \|\| \(advisor \? "Advisor"[^;]*;[^;]*withRecordChange\(since \? \{ \.\.\.world, \.\.\.since \} : world, outcome\.world, entry\)/);
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.doesNotMatch(main, /fileHouseholdReply\(written, \{ advisor: true, journalId: opts\?\.recordChangeId \|\| "" \}\)/);
  assert.match(main, /const \{ recordChangeId: _changeId, \.\.\.forProvider \} = opts \|\| \{\};/);
  // (saveRecordsFromMessage was never called and is gone: the check proposes, and what is ticked is filed. Review, 2026-12-10.)
  assert.match(main, /export async function proposeRecordsFromMessage/);
  assert.match(main, /export async function fileRecordLines/);
  assert.doesNotMatch(main, /saveRecordsFromMessage/);
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  // Named for what wrote them: a Scene, an Intervene or a time skip (review, 2026-12-10).
  assert.match(gameplay, /const recordSource = result\.mode === "interactive" \? "Scene" : reveal === "shown" \? "Intervene" : "Time skip";\n\s*worldWithImpacts = withRecordChange\(baseWorld, worldWithImpacts, \{\n\s*source: recordSource, undoable: false/);
  for (const [file, source] of [["science/useDesk.js", "You (Science)"]]) {
    assert.ok(readFileSync(new URL(`../Game/GameUI/${file}`, import.meta.url), "utf8").includes(`source: "${source}"`), file);
  }
  assert.match(readFileSync(new URL("../Game/GameUI/character.jsx", import.meta.url), "utf8"), /source: which === "business" \? "You \(Business\)" : "You \(Your page\)"/);
  assert.match(readFileSync(new URL("../Game/GameUI/people/usePeople.js", import.meta.url), "utf8"), /source = "You \(People\)"/);
  const advisor = readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(advisor, /<RecordChangeLine msg=\{msg\} question=\{question\} latest=\{latest\} \/>/);
  assert.ok(advisor.includes("catchUp: catchUp.text, recordChangeId });"));
  assert.match(advisor, /\.\.\.\(record\.recordChangeId \? \{ recordChangeId: record\.recordChangeId \} : \{\}\)/);
});

test("a gift and a power's use are told as such in the history", async () => {
  const { withGifts } = await import("./household.js");
  const { readCharacterLines, applyCharacterOps } = await import("./character.js");
  const before = { household: { brides: [{ name: "Mia" }] }, character: { possessions: [{ name: "Rolex" }], powers: [{ name: "Heart Sight" }] } };
  const done = applyCharacterOps(before.character, readCharacterLines("[CHARACTER] item give | name: Rolex | to: Mia\n[CHARACTER] power use | name: Heart Sight | note: read her mood"), { date: "2016-01-02" });
  const after = { household: withGifts(before.household, done.gifts, { date: "2016-01-02" }).household, character: done.character };
  assert.deepEqual(describeRecordChanges(before, after).notes, [
    "Gift to Mia: Rolex",
    "Chronicle (2 Jan 2016): He gave Mia Rolex.",
    "Possessions: − Rolex",
    "Power used: Heart Sight (read her mood)",
  ]);
});

test("edits to the bedroom log say what changed instead of a bare Records changed", async () => {
  const { describeRecordChanges } = await import("./recordChanges.js");
  const before = { household: { lovers: [{ name: "Clara Voss" }], log: { columns: [], rows: [{ name: "Clara Voss", times: 1 }], nights: [{ name: "Clara Voss", date: "2016-03-18" }, { name: "Clara Voss", date: "2016-03-17" }] } } };
  const after = { household: { lovers: [{ name: "Clara Voss" }], log: { columns: [], rows: [{ name: "Clara Voss", times: 1 }], nights: [{ name: "Clara Voss", date: "2016-03-18" }] } } };
  const { notes, sections } = describeRecordChanges(before, after);
  assert.deepEqual(sections, ["household"]);
  assert.deepEqual(notes, ["Nights log: 1 entry removed"]);
});

// Game 22 (HazePURPLEx, 2026-12-10): the growth engine's bookkeeping showed as "Anchor Value: none → 0".
test("the stats a change notes: not the growth engine's bookkeeping, and in numbers he reads", async () => {
  const { describeRecordChanges } = await import("./recordChanges.js");
  const before = { government: { institutions: [] }, countryStats: { NR: { customStats: { strategicReserves: 31521989804.85 }, population: { total: 13207554 }, military: { land: 21 }, economy: { gdp: 1e12 }, continuity: { gdpRemainder: 0.1 } } } };
  const after = JSON.parse(JSON.stringify(before));
  after.government = { institutions: [{ name: "The Senate" }] };
  after.countryStats.NR.customStats.strategicReserves = 31521658612.17;
  after.countryStats.NR.population.total = 13210073;
  after.countryStats.NR.military.land = 24;
  after.countryStats.NR.economy.gdp = 1.001e12;
  after.countryStats.NR.continuity.gdpRemainder = -2;
  const change = describeRecordChanges(before, after, { player: "NR" });
  assert.deepEqual(change.notes.slice(1), ["Strategic reserves: 31,521,989,805 → 31,521,658,612", "Population total: 13,207,554 → 13,210,073", "Military land: 21 → 24", "GDP: 1,000,000,000,000 → 1,001,000,000,000"]);
  assert.ok("continuity.gdpRemainder" in change.stats);
});

// "what else can we do to improve the advisor to do more automation for us that actually works" (HazePURPLEx,
// 2026-12-10): a checklist read last, a check that shows what a reply left unfiled to tick, and its new names.
test("the Advisor only files reviewed records, a check to tick, and the new names in a reply", async () => {
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(main, /circleDirective, venturesDirective, governmentDirective, rulesNow, todayLast, unfinishedLast, filingLast, powersLast, dealsDirective, settledLast, voicesLast\]/);
  // His typed lines, a group chat's replies and the check for missed records file again (taken out by the order
  // executor, 2026-12-19; back on the owner's word, 2026-12-20). An identity worn is still never filed from the prompt.
  // Once per message, under its saved entry, so a retry or a reload never files it twice (the politics QA, 2026-12-20).
  // Without the first form's note, whose lines the game has filed already (startForm.js).
  assert.match(main, /const own = withoutFiledNote\(said\);/);
  assert.match(main, /await fileHouseholdReply\(own, \{ advisor: true, source: "You \(typed in the chat\)", journalId: entry \}\)/);
  assert.match(main, /const entry = opts\.recordChangeId \? `\$\{opts\.recordChangeId\}-typed` : "";/);
  assert.match(main, /await fileHouseholdReply\(text, \{ advisor: true, journalId: recordChangeId, source \}\)/);
  assert.match(main, /void autoCheckRecords\(written, String\(userMessage \?\? ""\), filingCampaign, String\(_changeId \|\| ""\), filingScope\);/);
  assert.doesNotMatch(main, /void fileRecordLines\(\{ lines: \[wearLine/);
  // (`label`: what the text is, for a time skip's events read the same way: AI/main.jsx checkSkipForRecords)
  assert.match(main, /export async function proposeRecordsFromMessage\(\{ text = "", question = "", label = "", onRequest = null \} = \{\}\)/);
  assert.match(main, /export async function fileRecordLines\(/);
  const line = readFileSync(new URL("../Game/GameUI/recordChanges.jsx", import.meta.url), "utf8");
  assert.match(line, /Check for anything missed/);
  assert.match(line, /Found in this message: tick what to save/);
  const { FILING_CHECKLIST, newPeopleIn } = await import("./household.js");
  assert.match(FILING_CHECKLIST, /^\[Before You Finish: Your Records\]/);
  const h = { contacts: [{ name: "Sarah Davis" }], brides: [{ name: "Mia Torres" }] };
  const text = "[Mia: 2 | Ava: 1 | Him: 3]\nNight with Ava Klein and Sofia\nAt the gala he met Lena Park, and she laughed. Sarah Davis waved; she smiled. New Republica said she was fine. Xi Jinping spoke; her aide nodded.";
  assert.deepEqual(newPeopleIn(h, text, { known: ["Velvet"], knownText: '{"leader":"Xi Jinping"}' }), ["Ava Klein", "Sofia", "Lena Park"]);
});

// Review (2026-12-10): a first name of five letters or more is hers in any case.
test("a long first name in any case names her; a short one only with its capital", async () => {
  const { peopleNamedIn } = await import("./household.js");
  const h = { contacts: [{ name: "Sarah Davis" }, { name: "Mia Torres" }] };
  assert.deepEqual(peopleNamedIn(h, "what about sarah?"), ["Sarah Davis"]);
  assert.deepEqual(peopleNamedIn(h, "mia said"), []);
  assert.deepEqual(peopleNamedIn(h, "Mia said"), ["Mia Torres"]);
});

// HazePURPLEx (2026-12-10): "Send Nadia" and "Have Velvet" offered as new people, and nothing said how they met.
test("a sentence's opening word or a title is no part of a new name, and her card gets the sentence she came in", async () => {
  const { newPeopleIn, mentionOf } = await import("./household.js");
  const h = { contacts: [{ name: "Sarah Davis" }] };
  const text = "Send Nadia a rose, she would love it. Have Velvet book the table; she will. At the gala he met Lady Lena Park, and she laughed.";
  assert.deepEqual(newPeopleIn(h, text, { known: ["Velvet"] }), ["Lena Park"]);
  assert.equal(mentionOf(text, "Lena Park"), "At the gala he met Lady Lena Park, and she laughed.");
  assert.match(readFileSync(new URL("../Game/GameUI/recordChanges.jsx", import.meta.url), "utf8"), /fields: \{ name, \.\.\.\(mentionOf\(msg\.text, name\) \? \{ met: mentionOf\(msg\.text, name\) \} : \{\}\) \}/);
  const { FILING_CHECKLIST } = await import("./household.js");
  assert.match(FILING_CHECKLIST, /a contact line with met: where and how they met/);
});

// The review of 2026-12-10.
test("an undo takes off the change it made to a stat, keeping later changes to it by other records", () => {
  let world = { countryStats: { NR: { customStats: { fortune: 100 }, continuity: { anchor: 1 } } }, household: { brides: [] }, character: {} };
  let next = { ...world, household: { brides: [{ name: "Mia" }] }, countryStats: { NR: { customStats: { fortune: 200 }, continuity: { anchor: 2 } } } };
  world = withRecordChange(world, next, { id: "c1", source: "Advisor", player: "NR" });
  next = { ...world, character: { possessions: [{ name: "Rolex" }] }, countryStats: { NR: { customStats: { fortune: 500 }, continuity: { anchor: 3 } } } };
  world = withRecordChange(world, next, { id: "c2", source: "Advisor", player: "NR" });
  const done = undoRecordChange(world, "c1");
  assert.deepEqual(done.undone, ["c1"]);
  assert.equal(done.world.countryStats.NR.customStats.fortune, 400);
  assert.equal(done.world.countryStats.NR.continuity.anchor, 3, "bookkeeping moved since is left as it is");
  assert.equal(done.world.household.brides.length, 0);
});

test("a deed at a card's deed cap, a founding, a rename and a silence ended are each told", () => {
  const deeds = Array.from({ length: 30 }, (_, i) => ({ date: "2016-01-01", text: `deed ${i}` }));
  const before = { government: { institutions: [{ id: "t", name: "The Treasury", deeds, quiet: "2016-01-01" }, { id: "c", name: "The Court", quiet: "2016-01-01" }] } };
  const after = { government: { institutions: [
    { id: "t", name: "The Treasury of New Republica", deeds: [...deeds.slice(1), { date: "2016-01-08", text: "set the budget" }], founded: "2016-01-08", powers: "Taxes" },
    { id: "c", name: "The Court" },
  ] } };
  const { notes } = describeRecordChanges(before, after);
  assert.deepEqual(notes, [
    "Government: The Treasury renamed The Treasury of New Republica",
    "The Court: heard from again",
    "The Treasury of New Republica: set the budget",
    "The Treasury of New Republica: founded 2016-01-08",
    "The Treasury of New Republica updated (powers)",
  ]);
  const circle = describeRecordChanges({ circle: { people: [{ name: "Sable", deeds: Array.from({ length: 40 }, (_, i) => ({ text: `d${i}` })) }] } }, { circle: { people: [{ name: "Sable", deeds: [...Array.from({ length: 39 }, (_, i) => ({ text: `d${i + 1}` })), { text: "swore in the cohort" }] }] } });
  assert.deepEqual(circle.notes, ["Sable: swore in the cohort"]);
});

test("a deed in the history is cut at a word, and every record has a label", async () => {
  const { describeRecordChanges } = await import("./recordChanges.js");
  const long = "In the news: Luis Caputo emphasized that while the Central Bank's reserves are mounting, the peso band holds for now and the IMF review is on track";
  const before = { government: { institutions: [{ name: "Central Bank", status: "active", deeds: [] }] } };
  const after = { government: { institutions: [{ name: "Central Bank", status: "active", deeds: [{ date: "2026-02-05", text: long }] }] } };
  const note = describeRecordChanges(before, after).notes.find((entry) => entry.startsWith("Central Bank:"));
  assert.match(note, /…$/);
  assert.doesNotMatch(note, /\bm…$/);
  const { readFileSync } = await import("node:fs");
  const panel = readFileSync(new URL("../Game/GameUI/recordChanges.jsx", import.meta.url), "utf8");
  for (const key of RECORD_SECTIONS) assert.match(panel, new RegExp(`${key}: "`));
});

test("becoming one of his identities, and himself again, is said so (a play-through, 2026-12-17)", async () => {
  const { describeRecordChanges: tell } = await import("./recordChanges.js");
  const sheet = (wearing) => ({ character: { identities: [{ id: "i1", name: "Daniel Crane" }], wearing } });
  assert.deepEqual(tell(sheet(""), sheet("i1")).notes, ["Now as Daniel Crane"]);
  assert.deepEqual(tell(sheet("i1"), sheet("")).notes, ["Back to himself"]);
});

test("undoing a night takes back all it wrote, not its lines alone (a play-through, 2026-12-17)", async () => {
  const { withRecordChange: filed, undoRecordChange: undo } = await import("./recordChanges.js");
  const { normalizeHousehold: kept } = await import("./household.js");
  const before = { household: kept({ profiles: [{ name: "Ana" }] }), character: { identities: [{ id: "i1", name: "Daniel Crane" }] } };
  const ended = { household: kept({ profiles: [{ name: "Ana", size: "loves" }], dick: { name: "Dick", reviews: [{ name: "Ana", says: "Ten.", date: "2016-01-01" }] } }), character: { identities: [{ id: "i1", name: "Daniel Crane", women: [{ name: "Ana", date: "2016-01-01", nights: 1 }] }] } };
  const after = filed({ ...ended, ...before }, { ...ended, household: kept({ ...ended.household, chronicle: [{ date: "2016-01-01", text: "A night." }] }) }, { id: "c1", source: "Scene" });
  const back = undo(after, "c1");
  const world = back.world || back;
  assert.equal(world.household.profiles[0].size || "", "");
  assert.equal((world.household.dick?.reviews || []).length, 0);
  assert.equal(world.household.chronicle.length, 0);
  assert.equal(world.character.identities[0].women, undefined);
});

test("undo restores only the changed contact metadata, keeping later messages and settings", () => {
  const before = { phone: { threads: [{ author: "Test contact", heat: 25, messages: [{ text: "Hello" }] }, { author: "Other contact", heat: 8, messages: [] }], wallpaper: "old" } };
  const after = { ...before, phone: { ...before.phone, threads: before.phone.threads.map((thread, index) => index === 0 ? { ...thread, heat: 0 } : thread) } };
  const recorded = withRecordChange(before, after, { id: "test-contact-state", source: "Scene" });
  const saved = JSON.parse(JSON.stringify(recorded));
  assert.deepEqual(recordChangeFor(saved, { id: "test-contact-state" }).sections, ["phone"]);
  saved.phone.wallpaper = "new";
  saved.phone.threads[0].messages.push({ text: "A later message" });
  saved.phone.threads[1].heat = 19;
  const result = undoRecordChange(saved, "test-contact-state");
  assert.equal(result.blocked, "");
  assert.equal(result.world.phone.threads[0].heat, 25);
  assert.equal(result.world.phone.threads[0].messages.length, 2);
  assert.equal(result.world.phone.threads[1].heat, 19);
  assert.equal(result.world.phone.wallpaper, "new");
  saved.phone.threads[0].heat = 7;
  assert.equal(undoRecordChange(saved, "test-contact-state").world.phone.threads[0].heat, 7, "later contact state preserved");
});
test("an ordinary phone message is not a contact metadata journal entry", () => {
  const before = { phone: { threads: [{ author: "Test contact", heat: 0, messages: [] }] } };
  const after = { phone: { threads: [{ author: "Test contact", heat: 0, messages: [{ text: "Hello" }] }] } };
  assert.deepEqual(describeRecordChanges(before, after).sections, []);
});

// "Fortune: −$30" in a pounds game (HazePURPLEx, 2026-12-20): money in the change list is written in his fortune's own
// currency, as its stat has it; "$" only where his stats name none.
test("a change's money is written in his fortune's own currency", async () => {
  const { describeRecordChanges } = await import("./recordChanges.js");
  const pounds = { key: "fortune", label: "Fortune", kind: "currency", prefix: "£", suffix: "" };
  const world = (fortune, stats = [pounds]) => ({ character: { settings: { fortuneStat: "fortune" }, possessions: [{ name: fortune > 2900 ? "Coat" : "Coat (worn)" }] },
    person: { stats, values: { fortune } }, countryStats: { P1: { customStats: { fortune } } } });
  const said = describeRecordChanges(world(2940), world(2910)).notes.join(" | ");
  assert.match(said, /−£30/);
  assert.doesNotMatch(said, /\$/);
  const plain = [{ ...pounds, prefix: "" }];
  assert.match(describeRecordChanges(world(2940, plain), world(2910, plain)).notes.join(" | "), /−\$30/);
});

test("undoing what he told of a vote or his country puts both back as they were, and an entry from before the fix too", async () => {
  const { runDays } = await import("./countryDays.js");
  const { statPushOf, sumsOf, withStatPushes } = await import("./countrySums.js");
  const { openVotes, withPush } = await import("./votes.js");
  const UK = "United Kingdom", date = "2016-05-06";
  const beats = [{ id: "cal-2016-05-07-sadiq-khan-elected-mayor-of-london", date: "2016-05-07" }, { id: "cal-2016-06-24-britain-votes-to-leave-the-eu", date: "2016-06-24" }];
  const push = (w, what) => withPush(w, { vote: "EU referendum", side: "Remain", size: "large", what }, { date, open: openVotes(w, { date, beats }) }).world;
  const began = { person: { home: UK }, politicalActors: { schemaVersion: 1, byPolity: { [UK]: { government: { approval: 42, stability: 80, headOfGovernment: "David Cameron", rulingPartyIds: [] }, parties: [] } } } };
  const before = push(runDays(began, { from: "2016-05-01", to: date, beats }).world, "leaflets");
  const shot = statPushOf({ part: "order", way: "down", size: "huge", why: "shot" }, { places: [UK], home: UK, date, chat: true }).push;
  const after = withRecordChange(before, withStatPushes(push(before, "a rally"), [shot], date), { id: "told", source: "Advisor", date });
  assert.equal(after.votes.find((vote) => vote.id === "eu-referendum-2016").pushes.length, 2);
  const check = (told) => {
    const back = undoRecordChange(told, "told").world;
    assert.deepEqual(back.votes, before.votes, "the leaflets and the Mayor stay");
    assert.deepEqual(sumsOf(back, UK), sumsOf(before, UK));
    assert.equal(back.politicalActors.byPolity[UK].government.stability, before.politicalActors.byPolity[UK].government.stability, "its record too");
  };
  check(after);
  const parts = (was, now) => ({ __parts: Object.fromEntries(now.flatMap((row, at) => (JSON.stringify(row) === JSON.stringify(was[at]) ? [] : [[at, was[at] ?? null]]))) });
  check({ ...after, recordChanges: after.recordChanges.map((entry) => ({ ...entry, snapshot: { votes: parts(before.votes, after.votes), countrySums: parts(before.countrySums, after.countrySums) } })) });
});

// Played, 2026-12-27: "my office rent is £1,500 a month" was saved, and all the reply said of it was "Records changed".
test("a job, a course, regular money, cash and an identity are told by name, and the skip is told no more of them", async () => {
  const { governmentChangesSinceSkip } = await import("./government.js");
  const start = { person: { stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }], values: { fortune: 1000 } },
    character: { regular: [{ name: "Paper", kind: "cost", amount: 7, every: "week" }], jobs: [{ name: "The Crown", pay: 18000 }], identities: [{ name: "Nightshade", fortune: 100 }], cash: 20 } };
  const told = (character) => describeRecordChanges(start, { ...start, character: { ...start.character, ...character } }, { player: "NR" }).notes;
  assert.deepEqual(told({ regular: [{ name: "Office rent", kind: "cost", amount: 1500, every: "month" }] }), ["Regular money: + Office rent, −£1.5k a month", "Regular money: − Paper"]);
  assert.deepEqual(told({ regular: [{ name: "Paper", kind: "cost", amount: 9, every: "3 months" }] }), ["Regular money: Paper −£9 every 3 months"]);
  assert.deepEqual(told({ jobs: [{ name: "The Crown", pay: 18000, status: "left" }, { name: "The Post", role: "clerk", pay: 40000 }] }), ["Job: + The Post, clerk, +£40k a year", "Job: The Crown working → left"]);
  assert.deepEqual(told({ studies: [{ name: "UCL", subject: "Physics" }] }), ["Studies: + UCL, Physics"]);
  assert.deepEqual(told({ identities: [{ name: "Nightshade", fortune: 600 }, { name: "Ghost" }], cash: 70 }), ["Identity: + Ghost", "Nightshade's account: +£500", "Cash on you: +£50"]);
  assert.deepEqual(told({ cash: 20 }), []);
  // One reply that also changed his government: the skip is told of the bank, and nothing it was not told before.
  const both = withRecordChange(start, { ...start, government: { institutions: [{ name: "Central Bank", kind: "agency" }] }, character: { ...start.character, cash: 70 } }, { source: "Advisor", player: "NR" });
  assert.ok(both.recordChanges[0].notes.includes("Cash on you: +£50"));
  assert.deepEqual(governmentChangesSinceSkip(normalizeRecordChanges(both.recordChanges)), ["Government: + Central Bank"]);
});

test("what a reply could not save is kept with what it saved, or by itself, and never told to the skip", async () => {
  const { governmentChangesSinceSkip } = await import("./government.js");
  const before = start(), after = { ...before, government: { institutions: [{ name: "Central Bank", kind: "agency" }] } };
  const entry = { id: "a", source: "Advisor", player: "NR", messageId: "m" };
  const both = withUnsaved(withRecordChange(before, after, entry), ["Dinner: no day"], entry);
  assert.deepEqual(both.recordChanges.map((row) => [row.notes, row.unsaved, row.undoable]), [[["Government: + Central Bank"], ["Dinner: no day"], true]]);
  assert.deepEqual(governmentChangesSinceSkip(both.recordChanges), ["Government: + Central Bank"]);
  const alone = withUnsaved(before, ["Dinner: no day"], entry);
  assert.deepEqual(normalizeRecordChanges(alone.recordChanges).map((row) => [row.notes, row.unsaved, row.undoable, row.messageId]), [[[], ["Dinner: no day"], false, "m"]]);
  assert.equal(withUnsaved(before, [], entry), before);
  assert.equal(withUnsaved(before, ["x"], {}), before);
});
