// Run the tests: node --test src/runtime/government.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  advisorGovernmentBlock, applyGovernmentOps, fileGovernmentReply, findInstitution, institutionsAtWork, keepsGovernment, normalizeGovernment,
  isGovernmentNews, readGovernmentLines, settleGovernment, skipGovernmentBlock, speakerGovernmentBlock, withInstitution, withoutInstitution,
} from "./government.js";
import { withRecordChange } from "./recordChanges.js";
import { collectPlayerMaterial } from "../Game/AI/playerFocus.js";
import { scenarioRecordSeed } from "../../server/scenarioRecords.js";

// "Can we create an institution system for a government tab?" (HazePURPLEx, 2026-12-10): a charter, courts, a civil
// register, a budget, a foreign office and a legislature.
const SETUP = { institutions: [
  { name: "The Charter", kind: "constitution", rules: "Article 1. New Republica is a protectorate." },
  { name: "The High Court", kind: "courts", head: "Judge Ruth", powers: "Tries cases and hears appeals", needs: "Death sentences" },
  { name: "The Assembly", kind: "parliament", status: "planned", powers: "Debates and advises on laws" },
] };

test("the cards: kinds read in his words, one card a name, the same every read", () => {
  const g = normalizeGovernment(SETUP);
  assert.deepEqual(g.institutions.map((entry) => [entry.name, entry.kind, entry.status]), [["The Charter", "charter", "active"], ["The High Court", "court", "active"], ["The Assembly", "legislature", "planned"]]);
  assert.deepEqual(normalizeGovernment(g), g);
  assert.equal(normalizeGovernment({ institutions: [{ name: "A" }, { name: "a" }] }).institutions.length, 1);
  assert.equal(keepsGovernment({}), false);
  assert.equal(keepsGovernment({ government: SETUP }), true);
  assert.equal(findInstitution(g, "the high court").name, "The High Court");
});

test("the Advisor's lines set up, change and remove; an update for a name not there makes none", () => {
  const done = fileGovernmentReply({ government: SETUP }, [
    "Very good.",
    "[GOVERNMENT] add | name: The Foreign Office | kind: foreign office | head: Jax | powers: answers every power | status: active",
    "[GOVERNMENT] update | name: The High Court | deed: heard its first appeal",
    "[GOVERNMENT] update | name: High Courts | deed: x",
    "[GOVERNMENT] remove | name: The Charter",
  ].join("\n"), { date: "2016-01-05" });
  assert.equal(done.reply, "Very good.");
  const g = normalizeGovernment(done.world.government);
  assert.deepEqual(g.institutions.map((entry) => entry.name), ["The High Court", "The Assembly", "The Foreign Office"]);
  assert.equal(findInstitution(g, "The Foreign Office").founded, "2016-01-05");
  assert.deepEqual(findInstitution(g, "The High Court").deeds, [{ date: "2016-01-05", text: "heard its first appeal" }]);
  assert.ok(done.notes.some((note) => /High Courts: not on the cards/.test(note)));
  // One planned has no founding date until it is real.
  assert.equal(applyGovernmentOps({}, readGovernmentLines("[GOVERNMENT] add | name: The Register | status: planned"), { date: "2016-01-05" }).government.institutions[0].founded, "");
});

test("a time skip: told who acts, who is being set up, and its lines; after it the planned are real and the silent marked", () => {
  const block = skipGovernmentBlock(SETUP, { player: "Zandar" });
  assert.match(block, /AT WORK THIS PERIOD/);
  assert.match(block, /BEING SET UP: The Assembly/);
  assert.match(skipGovernmentBlock(SETUP, { player: "Zandar", polity: "New Republica" }), /ONE EVENT FOR ALL OF IT: everything these institutions do this period, foundings included, goes into ONE event of New Republica's news for the period, titled by its biggest story \(like "Senate Passes the Grain Act", never a bare "New Republica This Week"\), the most important first and one sentence for each/);
  assert.match(block, /government update \| name: <name> \| deed:/);
  assert.doesNotMatch(block.split("AT WORK")[1].split("BEING SET UP")[0], /The Charter/, "a charter is a text, it does not act");
  const settled = settleGovernment({ government: SETUP }, { lines: ["government add | name: The Civil Register | kind: register", "item add | name: Rolex"], events: [], date: "2016-02-01" });
  const g = normalizeGovernment(settled.world.government);
  assert.equal(findInstitution(g, "The Assembly").status, "active");
  assert.equal(findInstitution(g, "The Assembly").founded, "2016-02-01");
  assert.deepEqual(settled.founded, ["The Assembly"]);
  assert.deepEqual(settled.quiet, ["The High Court"]);
  assert.equal(findInstitution(g, "The High Court").quiet, "2016-02-01");
  assert.equal(findInstitution(g, "The Civil Register").status, "active", "an institution an event founds by name");
  assert.match(skipGovernmentBlock(g), /The High Court: nothing came of it last period, answer it first/);
  // An event naming it is a word from it.
  const heard = settleGovernment(settled.world, { events: [{ title: "The High Court rules on the port strike", playerRelated: true }], date: "2016-03-01" });
  assert.equal(findInstitution(heard.world.government, "The High Court").quiet, "");
  // A time skip removes nothing.
  assert.equal(settleGovernment({ government: SETUP }, { lines: ["government remove | name: The High Court"], date: "2016-02-01" }).world.government.institutions.length, 3);
});

test("the Advisor's view, an institution's own channel, the player focus", () => {
  const advisor = advisorGovernmentBlock(SETUP, { player: "Zandar" });
  assert.match(advisor, /\[Zandar's Government: Its Own Bodies, Kept by the Game\]/);
  assert.match(advisor, /They are not the international institutions/);
  assert.match(advisor, /The High Court \(Court\), led by Judge Ruth[\s\S]*May decide or do alone: Tries cases[\s\S]*Needs his own word for: Death sentences/);
  assert.match(advisor, /Keep the cards up to date yourself, without being asked/);
  assert.match(speakerGovernmentBlock(SETUP, "The High Court"), /You speak for The High Court/);
  assert.equal(speakerGovernmentBlock(SETUP, "Jax"), "");
  assert.deepEqual(institutionsAtWork(SETUP).map((entry) => entry.name), ["The High Court"]);
  assert.deepEqual(collectPlayerMaterial({ institutions: institutionsAtWork(SETUP) }).map((item) => [item.kind, item.label]), [["government", "The High Court"]]);
});

test("the panel's edits, the history of changes, and a scenario's setup", () => {
  let g = withInstitution({}, { name: "The Treasury", kind: "treasury", status: "planned" });
  const id = g.institutions[0].id;
  g = withInstitution(g, { id, name: "The Treasury", kind: "treasury", status: "active", powers: "Collects tax" });
  assert.equal(g.institutions.length, 1);
  assert.equal(g.institutions[0].status, "active");
  assert.equal(withoutInstitution(g, id).institutions.length, 0);
  const notes = withRecordChange({}, { government: g }, { id: "x", source: "You (Government)" }).recordChanges.at(-1).notes;
  assert.ok(notes.includes("Government: + The Treasury"), notes.join("; "));
  const seeded = scenarioRecordSeed("government", { institutions: [{ name: "The Court", deeds: [{ text: "x" }], quiet: "2016-01-01" }] });
  assert.deepEqual(seeded.institutions, [{ name: "The Court", deeds: [] }]);
});

test("wired in", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../Game/AI/householdFiling.js"), /fileGovernmentReply\(people\.world/);
  assert.match(read("../Game/AI/main.jsx"), /advisorGovernmentBlock\(worldData\?\.government/);
  assert.match(read("../Game/AI/main.jsx"), /speakerGovernmentBlock\(worldData\?\.government/);
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /skipGovernmentBlock\(governmentInHand\(world, playerName, hand\)/);
  assert.match(gameplay, /settleGovernment\(worldWithImpacts, \{[^}]*polity: governed\?\.countries\[0\] \|\| normalizeString\(baseGame\?\.country\), player: governed \? normalizeString\(baseGame\?\.country\) : leaderOf\(baseWorld, normalizeString\(baseGame\?\.country\)\), hand: governed \}\)/);
  assert.match(gameplay, /\|\| isGovernmentNews\(governmentInHand\(baseWorld, normalizeString\(baseGame\?\.country\), governedHand\), event, \{ polity: governedHand\?\.countries\[0\] \|\| normalizeString\(baseGame\?\.country\), player: governedHand \? normalizeString\(baseGame\?\.country\) : leaderOf\(baseWorld, normalizeString\(baseGame\?\.country\)\) \}\)/);
  assert.match(gameplay, /institutions: institutionsAtWork\(hostingSharedGame\(\) \? bundle\?\.world\?\.government : governmentInHand\(bundle\?\.world, normalizeString\(bundle\?\.game\?\.country\)\)\)/);
  assert.match(read("../Game/GameUI/hudDock.js"), /"laws", "government", "you", "people", "business", "power"/);
  assert.match(read("../multiplayer/host/projection.js"), /"government",/);
});

// "what do you think we should do" (HazePURPLEx, 2026-12-10): the week's news is never filed away as filler.
test("his government's news: an event naming two of his institutions, each as a whole name", () => {
  // Only news about him (review, 2026-12-10): "The Supreme Court of India" is not his court.
  const event = (title, description = "") => ({ title, description, playerRelated: true });
  assert.equal(isGovernmentNews(SETUP, event("Court Rules on Grain", "The High Court upheld the levy; The Assembly met for the first time.")), true);
  assert.equal(isGovernmentNews(SETUP, event("The High Court upholds the levy")), false);
  assert.equal(isGovernmentNews(SETUP, event("The High Courts of Gaul and The Assemblyman meet")), false);
  assert.equal(isGovernmentNews({ institutions: [{ name: "The Senate" }] }, event("The Senate passes the Grain Act")), true);
  assert.equal(isGovernmentNews({ institutions: [{ name: "The Senate", status: "abolished" }, { name: "The Charter" }] }, event("The Senate and The Charter")), true);
  assert.equal(isGovernmentNews({ institutions: [] }, event("The Senate and The Charter")), false);
  assert.equal(isGovernmentNews(SETUP, null), false);
});

// Game 22 (HazePURPLEx, 2026-12-10): the week's news called them "the Cabinet" and "the Council of State", and two
// skips that showed them at work left no deed on their cards.
test("the news may call them by a short name, in an event about him; heard only there, the event goes on the card", () => {
  const gov = { institutions: [
    { name: "The Cabinet of New Republica", kind: "council", status: "active" },
    { name: "The Protector's Council of State", kind: "council", status: "active" },
  ] };
  const week = { date: "2016-01-18", title: "New Republica This Week: The Cabinet Splits the Fusion Ring's Output, the Council of State Fixes the Border Law, and Three Hundred More Clinics Are Ordered", description: "The Cabinet met; the Council of State sat.", playerRelated: true };
  const abroad = { date: "2016-01-03", title: "Modi's Cabinet Approves an Irrigation Scheme", description: "The cabinet in New Delhi met." };
  const settled = settleGovernment({ government: gov }, { events: [abroad, week], date: "2016-01-22", polity: "New Republica" });
  assert.deepEqual(settled.quiet, []);
  const deeds = settled.world.government.institutions.map((entry) => entry.deeds.at(-1));
  assert.equal(deeds[0].date, "2016-01-18");
  assert.match(deeds[0].text, /^In the news: New Republica This Week: The Cabinet Splits the Fusion Ring's Output, the Council of…$/);
  assert.equal(isGovernmentNews(gov, week, { polity: "New Republica" }), true);
  // Abroad, a short name is anyone's cabinet.
  const only = settleGovernment({ government: gov }, { events: [abroad], date: "2016-01-22", polity: "New Republica" });
  assert.deepEqual(only.quiet, ["The Cabinet of New Republica", "The Protector's Council of State"]);
  assert.equal(isGovernmentNews(gov, { ...abroad, title: "Modi's Cabinet and Council of State" }, { polity: "New Republica" }), false);
  // A note in brackets is no part of what the news calls it.
  const shield = { institutions: [{ name: "The Shield (Republic Intelligence)", kind: "agency", status: "active" }] };
  assert.deepEqual(settleGovernment({ government: shield }, { events: [{ title: "The Shield Publishes Its First Border Docket", playerRelated: true }], date: "2016-01-22", polity: "New Republica" }).quiet, []);
  // Named again in the next period's news: one line for each event, never the same one twice.
  const again = settleGovernment(settled.world, { events: [week], date: "2016-01-29", polity: "New Republica" });
  assert.equal(again.world.government.institutions[0].deeds.filter((deed) => /^In the news/.test(deed.text)).length, 1);
});

// "fix them all" (HazePURPLEx, 2026-12-10): a law office drafts only when asked, so it owes no outcome each period.
test("one that acts only when he orders it: never at work, never quiet, but what the news shows of it is kept", () => {
  const gov = { institutions: [
    { name: "The Office of the Law", kind: "agency", alone: false },
    { name: "The Treasury of New Republica", kind: "treasury" },
  ] };
  const n = normalizeGovernment(gov);
  assert.deepEqual(n.institutions.map((entry) => entry.alone), [false, true]);
  assert.deepEqual(institutionsAtWork(gov).map((entry) => entry.name), ["The Treasury of New Republica"]);
  const skip = skipGovernmentBlock(gov, { player: "Zandar", polity: "New Republica" });
  assert.match(skip, /The Office of the Law \(Agency\)[\s\S]*Acts only when he orders it/);
  assert.doesNotMatch(skip.split("AT WORK THIS PERIOD")[1].split("\n")[0], /Office of the Law/);
  const quietWeek = settleGovernment({ government: gov }, { events: [], date: "2016-01-08", polity: "New Republica" });
  assert.deepEqual(quietWeek.quiet, ["The Treasury of New Republica"]);
  const named = settleGovernment({ government: gov }, { events: [{ date: "2016-01-07", title: "The Office of the Law Drafts the Entry Act", playerRelated: true }], date: "2016-01-08", polity: "New Republica" });
  assert.match(named.world.government.institutions[0].deeds.at(-1).text, /^In the news: The Office of the Law Drafts/);
  // The Advisor sets it, in his words.
  const filed = applyGovernmentOps(gov, readGovernmentLines("[GOVERNMENT] update | name: The Treasury of New Republica | on its own: no"), { date: "2016-01-02" });
  assert.equal(findInstitution(filed.government, "The Treasury of New Republica").alone, false);
  assert.match(advisorGovernmentBlock(gov), /alone \(yes: it acts on its own every period; no: only when he orders it/);
});

// Game 22 (HazePURPLEx, 2026-12-10): the week's news told the work by who did it, "Musk's energy directorate".
test("its leader named in news about him, where that leader leads no other one, is the institution heard", () => {
  const gov = { institutions: [
    { name: "The Ministry of Energy, Space and the Sky Array", kind: "ministry", head: "Elon Musk" },
    { name: "The Ministry of Health and Education", kind: "ministry", head: "Bill Gates" },
    { name: "The Cabinet of New Republica", kind: "council", head: "ATLAS, head of government" },
    { name: "The Government of New Republica", kind: "agency", head: "ATLAS" },
  ] };
  const week = { date: "2016-01-09", title: "The Fusion Ring Goes Up", description: "Musk's energy directorate topped out the hall. ATLAS reported the blocks rebuilt. The Barrier's gates stayed shut.", playerRelated: true };
  const settled = settleGovernment({ government: gov }, { events: [week], date: "2016-01-15", polity: "New Republica" });
  assert.deepEqual(settled.heard, ["The Ministry of Energy, Space and the Sky Array"]);
  assert.deepEqual(settled.quiet, ["The Ministry of Health and Education", "The Cabinet of New Republica", "The Government of New Republica"]);
  // Not in news about another power.
  assert.deepEqual(settleGovernment({ government: gov }, { events: [{ ...week, playerRelated: false }], date: "2016-01-15", polity: "New Republica" }).heard, []);
});

// The review of 2026-12-10.
test("a card is found by any name it goes by, one card a name: never a second card for a short name", () => {
  const gov = { institutions: [{ name: "The Treasury of New Republica", kind: "treasury" }, { name: "Republic Intelligence Service (RIS)", kind: "agency" }, { name: "The Lord Protector's Council of State", kind: "council" }] };
  const ops = readGovernmentLines([
    "[GOVERNMENT] update | name: Treasury | deed: set the budget",
    "[GOVERNMENT] add | name: The Treasury | head: Ruth",
    "[GOVERNMENT] update | name: RIS | deed: opened a file",
    "[GOVERNMENT] update | name: Council of State | deed: sat",
  ].join("\n"));
  const done = applyGovernmentOps(gov, ops, { date: "2016-01-05", polity: "New Republica" });
  assert.equal(done.government.institutions.length, 3);
  assert.deepEqual(done.government.institutions.map((entry) => entry.deeds.at(-1)?.text), ["set the budget", "opened a file", "sat"]);
  assert.equal(done.government.institutions[0].head, "Ruth");
  // In a time skip too: its line is a word from it, so it is not marked quiet.
  const settled = settleGovernment({ government: gov }, { lines: ["government update | name: Treasury | deed: paid the army"], date: "2016-01-08", polity: "New Republica" });
  assert.ok(!settled.quiet.includes("The Treasury of New Republica"));
  // Two cards a short name could be: neither.
  assert.equal(findInstitution({ institutions: [{ name: "The Senate of New Republica" }, { name: "The New Republica Senate" }] }, "Senate", { polity: "New Republica" }), null);
});

test("short names: the state before the name, the capitals in brackets, an owner of more than one word", () => {
  const gov = { institutions: [{ name: "The New Republica Senate" }, { name: "Republic Intelligence Service (RIS)" }, { name: "The Lord Protector's Council of State" }] };
  const week = { title: "The Senate votes", description: "RIS agents watched. The Council of State sat.", playerRelated: true };
  assert.deepEqual(settleGovernment({ government: gov }, { events: [week], date: "2016-01-08", polity: "New Republica" }).quiet, []);
  assert.deepEqual(settleGovernment({ government: gov }, { events: [{ title: "Paris sees iris blooms", playerRelated: true }], date: "2016-01-08", polity: "New Republica" }).quiet.length, 3);
});

test("only news about him names his institutions; a whole name abroad is another state's", () => {
  const gov = { institutions: [{ name: "The Supreme Court" }, { name: "The Senate" }] };
  const india = { title: "The Supreme Court of India and The Senate of Nowhere", description: "" };
  assert.equal(isGovernmentNews(gov, india, { polity: "New Republica" }), false);
  assert.deepEqual(settleGovernment({ government: gov }, { events: [india], date: "2016-01-08", polity: "New Republica" }).quiet, ["The Supreme Court", "The Senate"]);
  assert.equal(isGovernmentNews(gov, { ...india, description: "In New Republica, too." }, { polity: "New Republica" }), true);
});

test("leaders: three-letter surnames, titles taken off, a bare title and the player himself name nobody", () => {
  const gov = { institutions: [
    { name: "The Foreign Office", head: "Minister Anna Lee" },
    { name: "The Treasury", head: "Dr. Piet Vos" },
    { name: "The Cabinet", head: "The President" },
    { name: "The Protectorate", head: "Zandar Kel" },
  ] };
  const week = { title: "Talks", description: "Lee met the envoys. Vos paid the army. The President and Zandar Kel spoke.", playerRelated: true };
  const settled = settleGovernment({ government: gov }, { events: [week], date: "2016-01-08", polity: "New Republica", player: "Zandar Kel" });
  assert.deepEqual(settled.heard, ["The Foreign Office", "The Treasury"]);
  assert.deepEqual(settled.quiet, ["The Cabinet", "The Protectorate"]);
  // The deed is the sentence that names it, not the week's headline.
  assert.equal(settled.world.government.institutions[1].deeds.at(-1).text, "In the news: Vos paid the army.");
  // Told by their leaders, two of them make the week his government's news.
  assert.equal(isGovernmentNews(gov, week, { polity: "New Republica", player: "Zandar Kel" }), true);
});

test("his government's news counts only those at work on their own and those being set up", () => {
  const gov = { institutions: [{ name: "The Treasury" }, { name: "The Charter", kind: "charter" }, { name: "The Old Court", status: "suspended" }, { name: "The Office of the Law", alone: false }] };
  assert.equal(isGovernmentNews(gov, { title: "The Treasury sets the budget", playerRelated: true }), true, "one counted, one named");
  assert.equal(isGovernmentNews({ institutions: [{ name: "The Charter", kind: "charter" }] }, { title: "The Charter", playerRelated: true }), false);
});

test("the Advisor's and the skip's lines, however written", () => {
  const read = readGovernmentLines([
    "[GOVERNMENT] create | institution: **The Mint** | status: Active.",
    "[GOVERNMENT] update: The Treasury | deed: paid",
    "[GOVERNMENT] establish | body: The Register | kind: Register.",
  ].join("\n"));
  assert.deepEqual(read.map((op) => [op.op, op.fields.name, op.fields.status ?? op.fields.kind ?? op.fields.deed]), [["add", "The Mint", "Active"], ["update", "The Treasury", "paid"], ["add", "The Register", "Register"]]);
  assert.deepEqual(readGovernmentLines("[GOVERNMENT] update | name: The Treasury | deed: x", { tagged: false }).map((op) => op.fields.name), ["The Treasury"]);
});

test("a rename onto another card's name is refused; an edit by id never reaches another card", () => {
  let g = withInstitution({}, { name: "The Treasury" });
  g = withInstitution(g, { name: "The Court" });
  const court = g.institutions[1];
  assert.deepEqual(withInstitution(g, { ...court, name: "The Treasury" }), g);
  const renamed = withInstitution(g, { ...court, name: "The High Court" });
  assert.deepEqual(renamed.institutions.map((entry) => entry.name), ["The Treasury", "The High Court"]);
  assert.deepEqual(withRecordChange({ government: g }, { government: renamed }, { id: "r" }).recordChanges.at(-1).notes, ["Government: The Court renamed The High Court"]);
});

test("what he changed in his government since the last skip is carried out by the next one, stats and all", async () => {
  const { governmentChangesSinceSkip, skipGovernmentBlock } = await import("./government.js");
  const history = [
    { source: "You (Government)", sections: ["government"], notes: ["Central Bank: head: Old Name"] },
    { source: "Time skip", sections: ["government", "circle"], notes: ["Central Bank: In the news: rates held", "Stability: 42 → 48"] },
    { source: "You (Government)", sections: ["government"], notes: ["Central Bank: head: Santiago Bausili", "Stability: 48 → 48"] },
    { source: "Advisor", sections: ["government"], notes: ["Government: + Ministry of Deregulation"] },
    { source: "You (Inner Circle)", sections: ["circle"], notes: ["Marta: orders"] },
  ];
  assert.deepEqual(governmentChangesSinceSkip(history), ["Central Bank: head: Santiago Bausili", "Government: + Ministry of Deregulation"]);
  const block = skipGovernmentBlock({ institutions: [{ name: "Central Bank", kind: "agency", status: "active", powers: "sets rates" }] }, { player: "Javier Milei", polity: "Argentina", changes: governmentChangesSinceSkip(history) });
  assert.match(block, /CHANGED BY JAVIER MILEI SINCE THE LAST PERIOD: Central Bank: head: Santiago Bausili; Government: \+ Ministry of Deregulation/);
  assert.match(block, /WHAT IT MOVES/);
  assert.deepEqual(governmentChangesSinceSkip([{ source: "Time skip", sections: ["government"], notes: ["x"] }]), []);
});
